// shared bits for /api/recommend — format parsing, labels, tmdb gates, request context

import { normalizeRegion } from '$lib/regions';
import { normalizeLanguage } from '$lib/languages';
import { parseDecade } from '$lib/server/decade';
import { parseNotesWeight } from '$lib/server/notesWeight';
import { isExclusiveFormat, type MediaFormat, type SelectedType } from '$lib/server/catalog';
import { parsePlatforms } from '$lib/gamePlatforms';
import { parseAntiVibe } from '$lib/server/antiVibe';
import { parsePriceRange } from '$lib/server/priceRange';
import {
	parseSeriesLength,
	seasonCountAllowed,
	seasonsLabel,
	type SeriesLengthId
} from '$lib/server/seriesLength';
import { fetchTvSeasonCount, fetchTmdbRuntimeMinutes } from '$lib/server/tmdbTvDetails';
import { parseMaturity } from '$lib/server/maturity';
import { parseRuntimeBudget, runtimeAllowed, type RuntimeBudget } from '$lib/runtimeBudget';
import { parseServiceIds } from '$lib/myServices';
import { parseRecDepth } from '$lib/recDepth';

/** gemini-era knobs; llm.ts maps them onto claude too */
export function llmGenOpts() {
	return {
		json: true as const,
		maxOutputTokens: 4096
	};
}

/** Season count for TV picks — optional hard gate when Series Length is set. */
export async function resolveTvSeasons(
	tmdbId: number,
	mediaType: 'movie' | 'tv',
	seriesLength: SeriesLengthId | null,
	language?: string | null
): Promise<{ ok: boolean; number_of_seasons: number | null; seasons_label: string | null }> {
	if (mediaType !== 'tv' || !tmdbId) {
		return { ok: true, number_of_seasons: null, seasons_label: null };
	}
	const count = await fetchTvSeasonCount(tmdbId, language);
	if (!seasonCountAllowed(count, seriesLength)) {
		return { ok: false, number_of_seasons: count, seasons_label: seasonsLabel(count) };
	}
	return { ok: true, number_of_seasons: count, seasons_label: seasonsLabel(count) };
}

export async function movieRuntimeGate(
	tmdbId: number,
	mediaType: 'movie' | 'tv',
	budget: RuntimeBudget,
	language?: string | null
): Promise<{ ok: boolean; minutes: number | undefined }> {
	if (!tmdbId) return { ok: true, minutes: undefined };
	const minutes = await fetchTmdbRuntimeMinutes(tmdbId, mediaType, language);
	if (mediaType === 'movie' && !runtimeAllowed(minutes, budget)) {
		return { ok: false, minutes: minutes ?? undefined };
	}
	return { ok: true, minutes: minutes ?? undefined };
}

export const REC_LIMIT = 5;

export function parseOneFormat(raw: any): MediaFormat | null {
	const t = String(raw || '').toLowerCase().trim();
	if (t === 'movie' || t === 'movies' || t === 'film') return 'movie';
	if (t === 'series' || t === 'tv' || t === 'show' || t === 'shows') return 'series';
	if (t === 'anime') return 'anime';
	if (t === 'song' || t === 'songs' || t === 'music' || t === 'track') return 'songs';
	if (t === 'game' || t === 'games' || t === 'gaming' || t === 'videogame' || t === 'video-game')
		return 'games';
	if (
		t === 'book' ||
		t === 'books' ||
		t === 'manga' ||
		t === 'books-manga' ||
		t === 'booksmanga'
	)
		return 'books';
	if (
		t === 'board' ||
		t === 'boardgame' ||
		t === 'boardgames' ||
		t === 'board-games' ||
		t === 'tabletop'
	)
		return 'boardgames';
	if (t === 'roblox' || t === 'rbx' || t === 'roblox-games' || t === 'robloxgames') return 'roblox';
	if (
		t === 'fullvibe' ||
		t === 'full-vibe' ||
		t === 'vibe' ||
		t === 'itinerary' ||
		t === 'combo'
	)
		return 'fullvibe';
	return null;
}

/** Prefer body.types[]; fall back to legacy body.type. Empty = all media. Exclusive lanes win. */
export function normalizeTypes(body: any): MediaFormat[] {
	const out: MediaFormat[] = [];
	const seen = new Set<MediaFormat>();

	const push = (raw: any) => {
		const f = parseOneFormat(raw);
		if (!f || seen.has(f)) return;
		seen.add(f);
		out.push(f);
	};

	if (Array.isArray(body?.types)) {
		for (const t of body.types) push(t);
	} else if (body?.type != null && body.type !== '' && String(body.type).toLowerCase() !== 'all') {
		push(body.type);
	}

	// exclusive lanes — first one in this priority list wins
	for (const ex of [
		'fullvibe',
		'roblox',
		'boardgames',
		'books',
		'games',
		'songs'
	] as MediaFormat[]) {
		if (out.includes(ex)) return [ex];
	}
	return out.filter((t) => !isExclusiveFormat(t));
}

export function formatLabel(types: MediaFormat[]): string {
	if (!types.length) return 'all (movie, TV series, or anime)';
	return types
		.map((t) => {
			if (t === 'movie') return 'movie';
			if (t === 'series') return 'TV series';
			if (t === 'anime') return 'anime';
			if (t === 'games') return 'games';
			if (t === 'books') return 'books & manga';
			if (t === 'boardgames') return 'board games';
			if (t === 'roblox') return 'Roblox experiences';
			if (t === 'fullvibe') return 'full vibe itinerary';
			return 'songs';
		})
		.join(' OR ');
}

export function allowedMediaTypes(types: MediaFormat[]): string {
	if (!types.length) return '"TV Series", "Movie", "Anime Series"';
	const labels: string[] = [];
	if (types.includes('series')) labels.push('"TV Series"');
	if (types.includes('movie')) labels.push('"Movie"');
	if (types.includes('anime')) labels.push('"Anime Series"');
	return labels.join(', ') || '"TV Series", "Movie", "Anime Series"';
}

/** Legacy single SelectedType for response params when useful */
export function legacyType(types: MediaFormat[]): SelectedType {
	if (!types.length) return 'all';
	if (types.length === 1) return types[0];
	return 'all';
}

/** Tell Gemini to write pitches in the user's language when it's not english. */
export function languagePromptLine(language?: string | null): string {
	const lang = normalizeLanguage(language);
	if (lang === 'en-US' || lang.startsWith('en')) return '';
	return `- Response language (HARD): write matchReason / pitches in ${lang}. Keep title + searchQuery as the official localized title when you know it.`;
}

export function mediaTypeToTmdb(mediaType: string): 'movie' | 'tv' {
	const m = mediaType.toLowerCase();
	if (m.includes('movie') && !m.includes('series')) return 'movie';
	return 'tv';
}

/** everything the POST handler pulls out of the body, already normalized */
export type RecommendRequest = {
	body: any;
	selectedTypes: MediaFormat[];
	selectedType: SelectedType;
	isSongs: boolean;
	isGames: boolean;
	isBooks: boolean;
	isBoardGames: boolean;
	isRoblox: boolean;
	isFullVibe: boolean;
	decade: ReturnType<typeof parseDecade>;
	maturity: ReturnType<typeof parseMaturity>;
	priceRange: ReturnType<typeof parsePriceRange> | null;
	targetPlatforms: ReturnType<typeof parsePlatforms>;
	seriesLength: ReturnType<typeof parseSeriesLength> | null;
	notesWeight: ReturnType<typeof parseNotesWeight>;
	depth: ReturnType<typeof parseRecDepth>;
	selectedGenres: string[];
	vibePrompt: string;
	antiVibe: ReturnType<typeof parseAntiVibe>;
	region: ReturnType<typeof normalizeRegion>;
	language: ReturnType<typeof normalizeLanguage>;
	runtimeBudget: ReturnType<typeof parseRuntimeBudget>;
	wantedServices: ReturnType<typeof parseServiceIds>;
	excludeTitles: string[];
	excludeSet: Set<string>;
	likeTitles: string[];
	likeTitle: string | null;
	likeLabel: string;
	notesOnly: string;
	conciergePromptText: string;
};

/** caches the payload under this request's key, then responds */
export type Remember = (payload: Record<string, unknown>) => Promise<Response>;

export type RecommendContext = RecommendRequest & { remember: Remember };
