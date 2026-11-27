// roblox lane

import { error } from '@sveltejs/kit';
import { formatPlayerCount, lookupRobloxExperience, robloxLinks } from '$lib/server/robloxSearch';
import { buildRobloxConciergePrompt, parseGeminiRobloxRecs } from '$lib/server/extraFormatPrompts';
import { applyRecDepthToPrompt } from '$lib/recDepth';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import { llmGenOpts, REC_LIMIT, type RecommendContext } from './shared';

// roblox = gemini → public roblox omni-search + games/thumbnails for play links
export async function recommendRoblox(ctx: RecommendContext): Promise<Response> {
	const {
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
		throw error(503, 'Roblox recommendations need GEMINI_API_KEYS configured');
	}

	const robloxPrompt = applyRecDepthToPrompt(
		buildRobloxConciergePrompt({
			genres: selectedGenres,
			prompt: notesOnly,
			likeTitles,
			decade,
			notesWeight,
			maturity,
			antiVibe,
			language
		}),
		depth
	);

	try {
		let robloxRecs: ReturnType<typeof parseGeminiRobloxRecs> = [];
		let parseFailedTwice = false;
		for (let attempt = 0; attempt < 2; attempt++) {
			const llm = await callLlm(robloxPrompt, llmGenOpts());
			try {
				robloxRecs = parseGeminiRobloxRecs(llm.text);
				parseFailedTwice = false;
				break;
			} catch (parseErr: any) {
				console.error(
					'roblox json go boom',
					attempt === 0 ? '(retrying once)' : '(gave up)',
					parseErr?.message || parseErr
				);
				if (attempt === 0) continue;
				parseFailedTwice = true;
			}
		}
		if (parseFailedTwice) {
			throw new Error('Roblox model returned bad JSON — try again');
		}
		if (!robloxRecs.length) throw new Error('gemini returned no Roblox experiences');

		const recommendations = [];
		for (const rec of robloxRecs) {
			const hit = await lookupRobloxExperience({
				searchQuery: rec.searchQuery || rec.title,
				title: rec.title
			});
			const title = hit?.title || rec.title;
			const cover = hit?.coverUrl || hit?.image || hit?.poster_path || '';
			const year = hit?.year || rec.releaseYear || undefined;
			const rating = hit?.vote_average ?? hit?.rating ?? undefined;
			const pitch = rec.matchReason || hit?.overview || hit?.description || '';
			const links = hit ? robloxLinks(hit) : [];
			const players = formatPlayerCount(hit?.playerCount ?? null);
			const genres = [
				...(rec.actualGenres || []),
				...(hit?.genre && !rec.actualGenres?.includes(hit.genre) ? [hit.genre] : [])
			].filter(Boolean);

			recommendations.push({
				title,
				cover,
				poster_path: cover || null,
				image: cover || null,
				genres,
				pitch,
				overview: pitch,
				description: hit?.description || pitch,
				mediaType: 'Roblox',
				format: hit?.format || 'Roblox',
				seasonInfo: year,
				release_date: year,
				releaseYear: year,
				year,
				rating,
				vote_average: rating,
				searchQuery: rec.searchQuery,
				platforms: players ? [players, 'Roblox'] : ['Roblox'],
				creator: hit?.creator || undefined,
				content_rating: hit?.maturity || undefined,
				providers: links,
				storeLinks: links.map((l) => ({
					platform: l.name,
					url: l.url,
					store: l.name
				})),
				watch_link: hit?.playUrl || links[0]?.url || null,
				listen_url: hit?.playUrl || null,
				store_name: 'Roblox',
				roblox_universe_id: hit?.universeId,
				roblox_place_id: hit?.placeId,
				player_count: hit?.playerCount ?? null,
				likeTitle: likeLabel || undefined,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				kind: 'roblox' as const
			});
			if (recommendations.length >= REC_LIMIT) break;
		}

		if (!recommendations.length) throw new Error('no Roblox experiences resolved from catalog');

		return remember({
			ok: true,
			mocked: false,
			mode: 'roblox',
			params: {
				type: selectedType,
				types: selectedTypes,
				decade: decade?.id || null,
				maturity,
				notesWeight,
				userGenres: selectedGenres,
				prompt: vibePrompt,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				language
			},
			recommendation: recommendations[0],
			recommendations
		});
	} catch (e: any) {
		console.error('roblox recommend failed', e?.message || e);
		throw error(502, e?.message || 'Roblox recommendation failed');
	}
}
