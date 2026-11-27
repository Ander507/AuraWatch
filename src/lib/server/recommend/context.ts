// request body → normalized recommend context (+ the cache key built from it)

import { error } from '@sveltejs/kit';
import { cleanLikeTitle, parseLikeTitle, stripLikeClause } from '$lib/server/likeTitle';
import { normalizeRegion } from '$lib/regions';
import { normalizeLanguage } from '$lib/languages';
import { buildCacheKey } from '$lib/server/apiCache';
import { parseDecade } from '$lib/server/decade';
import { parseNotesWeight } from '$lib/server/notesWeight';
import type { MediaFormat } from '$lib/server/catalog';
import { parsePlatforms } from '$lib/gamePlatforms';
import { parseAntiVibe } from '$lib/server/antiVibe';
import { parsePriceRange } from '$lib/server/priceRange';
import { parseSeriesLength } from '$lib/server/seriesLength';
import { parseMaturity } from '$lib/server/maturity';
import { parseRuntimeBudget } from '$lib/runtimeBudget';
import { parseServiceIds } from '$lib/myServices';
import { parseRecDepth } from '$lib/recDepth';
import { legacyType, type RecommendRequest } from './shared';

/** pulls every knob out of the POST body. throws 400 when there's nothing to go on */
export function parseRecommendRequest(body: any, selectedTypes: MediaFormat[]): RecommendRequest {
	const isSongs = selectedTypes.length === 1 && selectedTypes[0] === 'songs';
	const isGames = selectedTypes.length === 1 && selectedTypes[0] === 'games';
	const isBooks = selectedTypes.length === 1 && selectedTypes[0] === 'books';
	const isBoardGames = selectedTypes.length === 1 && selectedTypes[0] === 'boardgames';
	const isRoblox = selectedTypes.length === 1 && selectedTypes[0] === 'roblox';
	const isFullVibe = selectedTypes.length === 1 && selectedTypes[0] === 'fullvibe';

	const selectedType = legacyType(selectedTypes);
	const decade = parseDecade(body.decade ?? body.era ?? body.yearDecade);
	const maturity = parseMaturity(
		body.maturity ?? body.contentRating ?? body.content_rating ?? body.ratingLevel
	);
	const priceRange = isGames
		? parsePriceRange(body.priceRange ?? body.price_range ?? body.priceTier)
		: null;
	const targetPlatforms = isGames
		? parsePlatforms(body.platforms ?? body.targetPlatforms ?? body.platform)
		: [];
	const wantsSeries =
		selectedTypes.includes('series') || selectedTypes.includes('anime');
	const seriesLength = wantsSeries
		? parseSeriesLength(
				body.seriesLength ?? body.seasonCount ?? body.seasons ?? body.series_length
			)
		: null;
	const notesWeight = parseNotesWeight(body.notesWeight ?? body.notes_weight ?? body.weight);
	const depth = parseRecDepth(body.depth ?? body.obscurity ?? body.niche);
	const selectedGenres: string[] = Array.isArray(body.genres)
		? body.genres.map((g: any) => String(g).trim()).filter(Boolean)
		: [];
	const vibePrompt = (body.prompt || body.vibe || body.text || '').toString().trim();
	const antiVibe = parseAntiVibe(
		body.antiVibe ?? body.anti_vibe ?? body.exclude ?? body.excludeVibe
	);
	const region = normalizeRegion(body.region);
	const language = normalizeLanguage(body.language ?? body.lang ?? body.locale);
	const runtimeBudget = parseRuntimeBudget(body.runtime ?? body.runtimeBudget);
	const wantedServices = parseServiceIds(body.services ?? body.apps ?? body.streamers);

	const excludeTitles: string[] = [];
	const excludeRaw = body.excludeTitles ?? body.exclude_titles ?? body.exclude ?? body.skipTitles;
	if (Array.isArray(excludeRaw)) {
		for (const t of excludeRaw) {
			const s = String(t || '').trim();
			if (s) excludeTitles.push(s);
		}
	} else if (typeof excludeRaw === 'string' && excludeRaw.trim()) {
		for (const t of excludeRaw.split(/[,|]/)) {
			const s = t.trim();
			if (s) excludeTitles.push(s);
		}
	}
	const excludeSet = new Set(excludeTitles.map((t) => t.toLowerCase()));

	const likeTitlesRaw: string[] = [];
	if (Array.isArray(body.likeTitles)) {
		for (const t of body.likeTitles) likeTitlesRaw.push(String(t));
	}
	if (Array.isArray(body.likes)) {
		for (const t of body.likes) likeTitlesRaw.push(String(t));
	}
	const singleLike = (body.likeTitle || body.like || '').toString();
	if (singleLike.trim()) likeTitlesRaw.push(singleLike);

	const likeTitles: string[] = [];
	const likeSeen = new Set<string>();
	for (const raw of likeTitlesRaw) {
		const cleaned = cleanLikeTitle(raw);
		if (!cleaned) continue;
		const key = cleaned.toLowerCase();
		if (likeSeen.has(key)) continue;
		likeSeen.add(key);
		likeTitles.push(cleaned);
	}

	const parsedFromPrompt = parseLikeTitle(vibePrompt);
	if (parsedFromPrompt && !likeSeen.has(parsedFromPrompt.toLowerCase())) {
		likeTitles.push(parsedFromPrompt);
	}

	const likeTitle = likeTitles[0] || null;
	const likeLabel = likeTitles.join(', ');
	const notesOnly = stripLikeClause(vibePrompt, likeTitle);

	if (!vibePrompt && !likeTitles.length && !selectedGenres.length && !selectedTypes.length) {
		throw error(400, 'pick a type, some genres, a like-title, or type a vibe prompt');
	}

	const conciergePromptText = [
		notesOnly,
		likeTitles.length ? `like ${likeLabel}` : ''
	]
		.filter(Boolean)
		.join(' — ');

	return {
		body,
		selectedTypes,
		selectedType,
		isSongs,
		isGames,
		isBooks,
		isBoardGames,
		isRoblox,
		isFullVibe,
		decade,
		maturity,
		priceRange,
		targetPlatforms,
		seriesLength,
		notesWeight,
		depth,
		selectedGenres,
		vibePrompt,
		antiVibe,
		region,
		language,
		runtimeBudget,
		wantedServices,
		excludeTitles,
		excludeSet,
		likeTitles,
		likeTitle,
		likeLabel,
		notesOnly,
		conciergePromptText
	};
}

export function recommendCacheKey(req: RecommendRequest): string {
	const {
		selectedTypes,
		selectedGenres,
		vibePrompt,
		antiVibe,
		likeTitles,
		notesWeight,
		depth,
		region,
		language,
		decade,
		maturity,
		priceRange,
		targetPlatforms,
		seriesLength,
		runtimeBudget,
		wantedServices,
		excludeTitles
	} = req;
	return buildCacheKey('recommend', {
		types: selectedTypes,
		genres: selectedGenres,
		prompt: vibePrompt,
		antiVibe,
		likes: likeTitles,
		notesWeight,
		depth,
		region,
		language,
		decade: decade?.id || null,
		maturity,
		priceRange,
		platforms: targetPlatforms,
		seriesLength,
		runtime: runtimeBudget || null,
		services: wantedServices,
		exclude: excludeTitles.slice(0, 40)
	});
}
