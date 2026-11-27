// songs lane

import { error } from '@sveltejs/kit';
import { lookupItunesTrack, songListenLinks } from '$lib/server/itunesSearch';
import { yearInDecade } from '$lib/server/decade';
import { applyRecDepthToPrompt } from '$lib/recDepth';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import { llmGenOpts, type RecommendContext } from './shared';
import { parseGeminiSongRecs, type GeminiSongRec } from './parsers';
import { buildMusicConciergePrompt } from './prompts';

// songs = gemini picks tracks, itunes fills covers/links. messy but works
export async function recommendSongs(ctx: RecommendContext): Promise<Response> {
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
		throw error(503, 'song recommendations need GEMINI_API_KEYS configured');
	}

	const musicPrompt = applyRecDepthToPrompt(
		buildMusicConciergePrompt({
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
		// json mode + fat token budget (3072) last time it truncated mid-object lol
		const llm = await callLlm(musicPrompt, llmGenOpts());
		let songRecs: GeminiSongRec[];
		try {
			songRecs = parseGeminiSongRecs(llm.text);
		} catch (parseErr: any) {
			console.error('song json go boom', parseErr?.message || parseErr, String(llm.text || '').slice(0, 400));
			throw new Error('music model returned bad JSON — try again');
		}
		if (!songRecs.length) throw new Error('gemini returned no songs');

		const filteredSongs = decade
			? songRecs.filter((r) => yearInDecade(r.releaseYear, decade))
			: songRecs;
		const songList = filteredSongs.length ? filteredSongs : songRecs;

		const recommendations = [];
		for (const rec of songList) {
			const track = await lookupItunesTrack(rec.searchQuery);
			const artist = track?.artist || rec.artist;
			const title = track?.title || rec.title;
			const listen = songListenLinks({ title, artist, appleUrl: track?.appleUrl });

			// reuse providers[] so the UI watch row Just Works™ for listen links
			recommendations.push({
				title,
				artist,
				cover: track?.cover || '',
				genres: rec.actualGenres.length
					? rec.actualGenres
					: track?.album
						? [track.album]
						: [],
				pitch: rec.matchReason,
				mediaType: 'Song',
				seasonInfo: rec.releaseYear || track?.year || undefined,
				rating: undefined,
				releaseYear: rec.releaseYear || track?.year || undefined,
				searchQuery: rec.searchQuery,
				region: undefined,
				providers: listen.map((l) => ({ name: l.name, logo: null, url: l.url })),
				zflix_url: listen[0]?.url, // not zflix. dont ask.
				listen_url: track?.appleUrl || listen[0]?.url,
				preview_url: track?.previewUrl || undefined,
				// binding audio preview source strictly to track id to prevent index desync during fast searches
				track_id: track?.id || undefined,
				apple_url: track?.appleUrl || undefined,
				likeTitle: likeLabel || undefined,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				kind: 'song' as const
			});
		}

		return remember({
			ok: true,
			mocked: false,
			mode: 'songs',
			params: {
				type: selectedType,
				types: selectedTypes,
				decade: decade?.id || null,
				maturity,
				notesWeight,
				userGenres: selectedGenres,
				prompt: vibePrompt,
				likeTitles: likeTitles.length ? likeTitles : undefined
			},
			recommendation: recommendations[0],
			recommendations
		});
	} catch (e: any) {
		console.error('song recommend failed', e?.message || e);
		throw error(502, e?.message || 'song recommendation failed');
	}
}
