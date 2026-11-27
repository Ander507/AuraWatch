import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { howManyKeysWeGot } from '$lib/server/geminiRotator';
import { howManyIgdbCreds } from '$lib/server/igdbAuth';
import { cacheGet, cacheSet } from '$lib/server/apiCache';
import { BOARD_GAMES_COMING_SOON, BOARD_GAMES_SOON_COPY } from '$lib/boardGamesGate';
import { ROBLOX_COMING_SOON, ROBLOX_SOON_COPY } from '$lib/robloxGate';
import { normalizeTypes, type RecommendContext } from '$lib/server/recommend/shared';
import { parseRecommendRequest, recommendCacheKey } from '$lib/server/recommend/context';
import { trySecretPicks } from '$lib/server/recommend/secrets';
import { recommendSongs } from '$lib/server/recommend/songs';
import { recommendGames } from '$lib/server/recommend/games';
import { recommendBooks } from '$lib/server/recommend/books';
import { recommendBoardGames } from '$lib/server/recommend/boardgames';
import { recommendRoblox } from '$lib/server/recommend/roblox';
import { recommendFullVibe } from '$lib/server/recommend/fullvibe';
import { catalogPicks, tryConciergePicks, trySimilarPicks } from '$lib/server/recommend/movies';

export const POST: RequestHandler = async ({ request }) => {
	let body: any = {};
	try {
		body = await request.json();
	} catch {
		throw error(400, 'need json body');
	}

	const selectedTypes = normalizeTypes(body);
	const isBoardGames = selectedTypes.length === 1 && selectedTypes[0] === 'boardgames';
	const isRoblox = selectedTypes.length === 1 && selectedTypes[0] === 'roblox';

	// parking board game picks until the bgg token actually clears review
	if (isBoardGames && BOARD_GAMES_COMING_SOON) {
		return json(
			{
				ok: false,
				comingSoon: true,
				error: BOARD_GAMES_SOON_COPY.title,
				message: BOARD_GAMES_SOON_COPY.body
			},
			{ status: 503 }
		);
	}

	if (isRoblox && ROBLOX_COMING_SOON) {
		return json(
			{
				ok: false,
				comingSoon: true,
				error: ROBLOX_SOON_COPY.title,
				message: ROBLOX_SOON_COPY.body
			},
			{ status: 503 }
		);
	}

	const req = parseRecommendRequest(body, selectedTypes);

	// cache this so we don't nuke our API limits and keep the UI snappy
	const cacheKey = recommendCacheKey(req);
	const cached = await cacheGet<Record<string, unknown>>(cacheKey);
	if (cached && cached.ok) {
		return json({ ...cached, fromCache: true });
	}

	const ctx: RecommendContext = {
		...req,
		remember: async (payload) => {
			await cacheSet(cacheKey, payload);
			return json(payload);
		}
	};

	const secret = await trySecretPicks(ctx);
	if (secret) return secret;

	if (ctx.isSongs) return recommendSongs(ctx);
	if (ctx.isGames) return recommendGames(ctx);
	if (ctx.isBooks) return recommendBooks(ctx);
	if (ctx.isBoardGames) return recommendBoardGames(ctx);
	if (ctx.isRoblox) return recommendRoblox(ctx);
	if (ctx.isFullVibe) return recommendFullVibe(ctx);

	// movies / tv / anime: similar-to → llm concierge → local catalog
	return (
		(await trySimilarPicks(ctx)) ?? (await tryConciergePicks(ctx)) ?? (await catalogPicks(ctx))
	);
};

export const GET: RequestHandler = async () => {
	return json({
		ok: true,
		msg: 'POST { types, genres, prompt, antiVibe, likeTitles, region, language, decade, maturity, priceRange, platforms, seriesLength, notesWeight, depth }',
		keys_loaded: howManyKeysWeGot(),
		igdb: howManyIgdbCreds() > 0
	});
};
