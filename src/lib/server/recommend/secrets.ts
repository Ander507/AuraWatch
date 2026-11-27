// easter egg lanes — checked before any model call

import { error } from '@sveltejs/kit';
import {
	fetchOnMyOwnTrack,
	fetchSurronsterNewest,
	isSurronSongSecret,
	isSurronsterVibeSecret,
	songSecretRecommendation,
	surronsterVidRecommendations
} from '$lib/server/easterEggs';
import { REC_LIMIT, type RecommendContext } from './shared';

/** returns a response when the prompt trips an easter egg, otherwise null */
export async function trySecretPicks(ctx: RecommendContext): Promise<Response | null> {
	const {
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
		notesWeight,
		selectedGenres,
		vibePrompt,
		likeTitles,
		likeLabel,
		notesOnly,
		remember
	} = ctx;

	const secretHaystack = [vibePrompt, notesOnly, ...likeTitles, ...selectedGenres].join(' ');

	// 🤫 Songs: Surron / Talaria → only On My Own by Kyle The Hooligan
	if (isSongs && isSurronSongSecret(secretHaystack)) {
		const track = await fetchOnMyOwnTrack();
		if (!track) throw error(502, 'could not load the secret track');
		const rec = {
			...songSecretRecommendation(track),
			likeTitle: likeLabel || 'Sur Ronster',
			likeTitles: likeTitles.length ? likeTitles : ['Sur Ronster']
		};
		return remember({
			ok: true,
			mocked: false,
			mode: 'songs-secret',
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
			recommendation: rec,
			recommendations: [rec]
		});
	}

	// 🤫 Movies/TV: surronster vibe → newest @surronster uploads
	if (!isSongs && !isGames && !isBooks && !isBoardGames && !isRoblox && !isFullVibe && isSurronsterVibeSecret(secretHaystack)) {
		const vids = await fetchSurronsterNewest(REC_LIMIT);
		if (!vids.length) throw error(502, 'could not load Sur Ronster videos');
		const recommendations = surronsterVidRecommendations(vids);
		return remember({
			ok: true,
			mocked: false,
			mode: 'surronster',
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
	}

	return null;
}
