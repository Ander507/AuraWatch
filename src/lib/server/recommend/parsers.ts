// json → typed picks for songs, games, and movies/tv (repair pass lives in geminiJson.ts)

import { safeParseGeminiJson } from '$lib/server/geminiJson';
import { REC_LIMIT } from './shared';

export type GeminiRec = {
	title: string;
	releaseYear: string;
	mediaType: string;
	actualGenres: string[];
	matchReason: string;
	searchQuery: string;
};

export function safeParseJson(raw: string): any {
	return safeParseGeminiJson(raw);
}

export type GeminiSongRec = {
	title: string;
	artist: string;
	releaseYear: string;
	actualGenres: string[];
	matchReason: string;
	searchQuery: string;
};

export type GeminiGameRec = {
	title: string;
	releaseYear: string;
	actualGenres: string[];
	matchReason: string;
	searchQuery: string;
};


export function parseGeminiGameRecs(raw: string): GeminiGameRec[] {
	const parsed = safeParseJson(raw);
	let list: any[] = [];
	if (Array.isArray(parsed?.recommendations)) list = parsed.recommendations;
	else if (Array.isArray(parsed)) list = parsed;
	else if (parsed?.title) list = [parsed];

	const out: GeminiGameRec[] = [];
	const seen = new Set<string>();

	for (const item of list) {
		const title = String(item?.title || '').trim();
		if (!title) continue;
		const key = title.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);

		let genres: string[] = [];
		if (Array.isArray(item?.actualGenres)) {
			genres = item.actualGenres.map((g: any) => String(g)).filter(Boolean);
		} else if (Array.isArray(item?.genres)) {
			genres = item.genres.map((g: any) => String(g)).filter(Boolean);
		}

		const releaseYear = String(item?.releaseYear || item?.year || '').trim().slice(0, 4);
		out.push({
			title,
			releaseYear,
			actualGenres: genres,
			matchReason: String(item?.matchReason || item?.pitch || '').trim(),
			searchQuery:
				String(item?.searchQuery || '').trim() ||
				(releaseYear ? `${title} (${releaseYear})` : title)
		});
		if (out.length >= REC_LIMIT) break;
	}
	return out;
}

export function parseGeminiSongRecs(raw: string): GeminiSongRec[] {
	const parsed = safeParseJson(raw);
	let list: any[] = [];
	if (Array.isArray(parsed?.recommendations)) list = parsed.recommendations;
	else if (Array.isArray(parsed)) list = parsed;
	else if (parsed?.title) list = [parsed];

	const out: GeminiSongRec[] = [];
	const seen = new Set<string>();

	for (const item of list) {
		const title = String(item?.title || '').trim();
		const artist = String(item?.artist || item?.artists || '').trim();
		if (!title || !artist) continue;

		const key = (artist + '::' + title).toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);

		let genres: string[] = [];
		if (Array.isArray(item?.actualGenres)) {
			genres = item.actualGenres.map((g: any) => String(g)).filter(Boolean);
		} else if (Array.isArray(item?.genres)) {
			genres = item.genres.map((g: any) => String(g)).filter(Boolean);
		}

		out.push({
			title,
			artist,
			releaseYear: String(item?.releaseYear || item?.year || '').trim().slice(0, 4),
			actualGenres: genres,
			matchReason: String(item?.matchReason || item?.pitch || '').trim(),
			searchQuery: String(item?.searchQuery || '').trim() || artist + ' - ' + title
		});
		if (out.length >= REC_LIMIT) break;
	}
	return out;
}


export function parseGeminiRec(raw: string | Record<string, any>): GeminiRec {
	const parsed =
		typeof raw === 'object' && raw !== null
			? raw
			: safeParseJson(String(raw));
	const title = String(parsed.title || '').trim();
	if (!title) throw new Error('gemini returned empty title');

	const releaseYear = String(parsed.releaseYear || '')
		.trim()
		.slice(0, 4);
	const searchQuery =
		String(parsed.searchQuery || '').trim() ||
		(releaseYear ? `${title} (${releaseYear})` : title);

	return {
		title,
		releaseYear,
		mediaType: String(parsed.mediaType || 'TV Series').trim(),
		actualGenres: Array.isArray(parsed.actualGenres)
			? parsed.actualGenres.map((g: any) => String(g)).filter(Boolean)
			: [],
		matchReason: String(parsed.matchReason || '').trim(),
		searchQuery
	};
}

export function parseGeminiRecs(raw: string): GeminiRec[] {
	const parsed = safeParseJson(raw);
	const list = Array.isArray(parsed?.recommendations)
		? parsed.recommendations
		: Array.isArray(parsed)
			? parsed
			: parsed?.title
				? [parsed]
				: [];

	const out: GeminiRec[] = [];
	const seen = new Set<string>();
	for (const item of list) {
		try {
			const rec = parseGeminiRec(item);
			const key = rec.title.toLowerCase();
			if (seen.has(key)) continue;
			seen.add(key);
			out.push(rec);
			if (out.length >= REC_LIMIT) break;
		} catch {
			/* skip bad row */
		}
	}
	return out;
}
