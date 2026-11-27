// video games lane

import { error } from '@sveltejs/kit';
import { yearInDecade } from '$lib/server/decade';
import { priceRangeBadge } from '$lib/server/priceRange';
import {
	buildStoreLinksForPlatforms,
	gamePassesMaturity,
	lookupIgdbGame,
	primaryStoreLink
} from '$lib/server/igdbSearch';
import { howManyIgdbCreds } from '$lib/server/igdbAuth';
import { applyRecDepthToPrompt } from '$lib/recDepth';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import { llmGenOpts, REC_LIMIT, type RecommendContext } from './shared';
import { parseGeminiGameRecs, type GeminiGameRec } from './parsers';
import { buildGamesConciergePrompt } from './prompts';

// games = gemini picks titles, IGDB fills covers / platforms / store links
export async function recommendGames(ctx: RecommendContext): Promise<Response> {
	const {
		selectedTypes,
		selectedType,
		decade,
		maturity,
		priceRange,
		targetPlatforms,
		notesWeight,
		depth,
		selectedGenres,
		vibePrompt,
		antiVibe,
		language,
		likeTitles,
		likeLabel,
		notesOnly,
		remember
	} = ctx;

	if (!hasAnyLlm()) {
		throw error(503, 'game recommendations need GEMINI_API_KEYS configured');
	}
	if (howManyIgdbCreds() <= 0) {
		throw error(
			503,
			'game recommendations need IGDB_CLIENT_ID + IGDB_CLIENT_SECRET (Twitch app)'
		);
	}

	const gamesPrompt = applyRecDepthToPrompt(
		buildGamesConciergePrompt({
			genres: selectedGenres,
			prompt: notesOnly,
			likeTitles,
			decade,
			notesWeight,
			maturity,
			priceRange,
			antiVibe,
			platforms: targetPlatforms,
			language
		}),
		depth
	);
	const priceLabel = priceRangeBadge(priceRange);

	try {
		const llm = await callLlm(gamesPrompt, llmGenOpts());
		let gameRecs: GeminiGameRec[];
		try {
			gameRecs = parseGeminiGameRecs(llm.text);
		} catch (parseErr: any) {
			console.error(
				'game json go boom',
				parseErr?.message || parseErr,
				String(llm.text || '').slice(0, 400)
			);
			throw new Error('games model returned bad JSON — try again');
		}
		if (!gameRecs.length) throw new Error('gemini returned no games');

		const filteredGames = decade
			? gameRecs.filter((r) => yearInDecade(r.releaseYear, decade))
			: gameRecs;
		const gameList = filteredGames.length ? filteredGames : gameRecs;

		const recommendations = [];
		for (const rec of gameList) {
			const hit = await lookupIgdbGame({
				searchQuery: rec.searchQuery,
				title: rec.title,
				releaseYear: rec.releaseYear
			});

			if (hit && !gamePassesMaturity(hit.maturityCert, maturity)) {
				continue;
			}

			const title = hit?.title || rec.title;
			const year = hit?.year || rec.releaseYear || undefined;
			const rawStores = hit?.stores?.length
				? hit.stores
				: [
						{
							name: 'IGDB',
							url: `https://www.igdb.com/search?type=1&q=${encodeURIComponent(title)}`,
							logo: null
						}
					];
			const storeLinks = buildStoreLinksForPlatforms(
				rawStores,
				targetPlatforms,
				hit?.platforms || []
			);
			const primaryFallback = primaryStoreLink(rawStores, targetPlatforms);
			const primaryUrl = storeLinks[0]?.url || primaryFallback?.url || null;
			const primaryStoreName = storeLinks[0]?.store || primaryFallback?.name || undefined;
			const platformLabels =
				hit?.platforms?.map((p) => p.abbreviation || p.name).filter(Boolean) || [];

			recommendations.push({
				title,
				cover: hit?.coverUrl || '',
				genres: rec.actualGenres.length ? rec.actualGenres : hit?.genres || [],
				pitch: rec.matchReason,
				mediaType: 'Game',
				seasonInfo: year,
				rating: hit?.rating ?? undefined,
				criticScore: hit?.criticScore ?? undefined,
				content_rating: hit?.contentRating || undefined,
				price_range: priceRange || undefined,
				priceLabel: priceLabel || undefined,
				releaseYear: year,
				searchQuery: rec.searchQuery,
				igdb_id: hit?.id,
				// Hardware only — never mix storefront names into platforms
				platforms: platformLabels,
				region: undefined,
				storeLinks,
				// Storefronts only (legacy consumers); UI uses storeLinks + platforms
				providers: storeLinks.map((s) => ({
					name: s.platform || s.store,
					logo: null,
					url: s.url || null
				})),
				watch_link: primaryUrl,
				zflix_url: primaryUrl,
				listen_url: primaryUrl,
				store_name: primaryStoreName,
				likeTitle: likeLabel || undefined,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				kind: 'game' as const
			});

			if (recommendations.length >= REC_LIMIT) break;
		}

		if (!recommendations.length) {
			throw new Error('no games passed IGDB lookup / maturity gate');
		}

		return remember({
			ok: true,
			mocked: false,
			mode: 'games',
			params: {
				type: selectedType,
				types: selectedTypes,
				decade: decade?.id || null,
				maturity,
				priceRange,
				platforms: targetPlatforms.length ? targetPlatforms : undefined,
				notesWeight,
				userGenres: selectedGenres,
				prompt: vibePrompt,
				likeTitles: likeTitles.length ? likeTitles : undefined
			},
			recommendation: recommendations[0],
			recommendations
		});
	} catch (e: any) {
		console.error('game recommend failed', e?.message || e);
		throw error(502, e?.message || 'game recommendation failed');
	}
}
