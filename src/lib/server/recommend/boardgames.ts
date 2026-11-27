// board games lane

import { error } from '@sveltejs/kit';
import { bggLinks, lookupBggGame } from '$lib/server/bggSearch';
import {
	buildBoardGamesConciergePrompt,
	parseGeminiBoardRecs
} from '$lib/server/extraFormatPrompts';
import { applyRecDepthToPrompt } from '$lib/recDepth';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import { llmGenOpts, REC_LIMIT, type RecommendContext } from './shared';

// board games = gemini → bgg xml search/thing for box art
export async function recommendBoardGames(ctx: RecommendContext): Promise<Response> {
	const {
		body,
		selectedTypes,
		selectedType,
		decade,
		maturity,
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
		throw error(503, 'board game recommendations need GEMINI_API_KEYS configured');
	}

	const playerCount = (body.playerCount || body.players || '').toString().trim();
	const complexity = (body.complexity || body.weight || '').toString().trim();

	const boardPrompt = applyRecDepthToPrompt(
		buildBoardGamesConciergePrompt({
			genres: selectedGenres,
			prompt: notesOnly,
			likeTitles,
			decade,
			notesWeight,
			maturity,
			antiVibe,
			language,
			playerCount: playerCount || undefined,
			complexity: complexity || undefined
		}),
		depth
	);

	try {
		// one retry if gemini hands us broken json after the repair pass
		let boardRecs: ReturnType<typeof parseGeminiBoardRecs> = [];
		let parseFailedTwice = false;
		for (let attempt = 0; attempt < 2; attempt++) {
			const llm = await callLlm(boardPrompt, llmGenOpts());
			try {
				// making sure we actually use the repair pass for board games so it stops exploding
				boardRecs = parseGeminiBoardRecs(llm.text);
				parseFailedTwice = false;
				break;
			} catch (parseErr: any) {
				console.error(
					'board json go boom',
					attempt === 0 ? '(retrying once)' : '(gave up)',
					parseErr?.message || parseErr
				);
				if (attempt === 0) continue;
				parseFailedTwice = true;
			}
		}
		if (parseFailedTwice) {
			throw new Error('board games model returned bad JSON — try again');
		}
		if (!boardRecs.length) throw new Error('gemini returned no board games');

		const recommendations = [];
		for (const rec of boardRecs) {
			const hit = await lookupBggGame({
				searchQuery: rec.searchQuery || rec.title,
				title: rec.title,
				year: rec.releaseYear
			});
			const title = hit?.title || rec.title;
			const cover = hit?.coverUrl || hit?.image || hit?.poster_path || '';
			const year = hit?.year || hit?.release_date || rec.releaseYear || undefined;
			const rating = hit?.vote_average ?? hit?.rating ?? undefined;
			const pitch = rec.matchReason || hit?.overview || hit?.description || '';
			const links = hit ? bggLinks(hit) : [];
			const players =
				hit?.minPlayers != null && hit?.maxPlayers != null
					? `${hit.minPlayers}–${hit.maxPlayers} players`
					: rec.playerCount || undefined;

			// normalizing the data to look exactly like a movie or video game result
			recommendations.push({
				title,
				cover,
				poster_path: cover || null,
				image: cover || null,
				genres: rec.actualGenres,
				pitch,
				overview: pitch,
				description: hit?.description || pitch,
				mediaType: 'Board Game',
				format: hit?.format || 'Board Games',
				seasonInfo: year,
				release_date: year,
				releaseYear: year,
				year,
				rating,
				vote_average: rating,
				criticScore: hit?.criticScore ?? undefined,
				searchQuery: rec.searchQuery,
				platforms: players ? [players] : undefined,
				complexity: rec.complexity || undefined,
				playingTime: hit?.playingTime || undefined,
				providers: links,
				storeLinks: links.map((l) => ({
					platform: l.name,
					url: l.url,
					store: l.name
				})),
				watch_link: hit?.bggUrl || links[0]?.url || null,
				listen_url: hit?.bggUrl || null,
				bgg_id: hit?.id,
				likeTitle: likeLabel || undefined,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				kind: 'boardgame' as const
			});
			if (recommendations.length >= REC_LIMIT) break;
		}

		if (!recommendations.length) throw new Error('no board games resolved from BGG');

		return remember({
			ok: true,
			mocked: false,
			mode: 'boardgames',
			params: {
				type: selectedType,
				types: selectedTypes,
				decade: decade?.id || null,
				maturity,
				notesWeight,
				userGenres: selectedGenres,
				prompt: vibePrompt,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				playerCount: playerCount || undefined,
				complexity: complexity || undefined,
				language
			},
			recommendation: recommendations[0],
			recommendations
		});
	} catch (e: any) {
		console.error('board game recommend failed', e?.message || e);
		throw error(502, e?.message || 'board game recommendation failed');
	}
}
