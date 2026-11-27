// full vibe lane

import { error } from '@sveltejs/kit';
import { fetchWatchProviders } from '$lib/server/tmdbProviders';
import { searchTmdbPoster } from '$lib/server/tmdbSearch';
import { fetchTmdbTrailerKey } from '$lib/server/tmdbVideos';
import { lookupItunesTrack, songListenLinks } from '$lib/server/itunesSearch';
import { tmdbCriticPercent } from '$lib/server/tmdbCriticScore';
import { resolveSnackPairing } from '$lib/server/snackPairing';
import { buildFullVibePrompt, parseGeminiVibeBundle } from '$lib/server/extraFormatPrompts';
import { applyRecDepthToPrompt } from '$lib/recDepth';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import { llmGenOpts, mediaTypeToTmdb, type RecommendContext } from './shared';

// full vibe itinerary — one watch + one listen + one snack, same mood
export async function recommendFullVibe(ctx: RecommendContext): Promise<Response> {
	const {
		selectedTypes,
		selectedType,
		maturity,
		depth,
		selectedGenres,
		vibePrompt,
		antiVibe,
		region,
		language,
		notesOnly,
		remember
	} = ctx;

	if (!hasAnyLlm()) {
		throw error(503, 'full vibe needs GEMINI_API_KEYS configured');
	}
	if (!vibePrompt && !selectedGenres.length) {
		throw error(400, 'drop a vibe note for Full Vibe (e.g. rainy sunday cozy)');
	}

	const vibeBundlePrompt = applyRecDepthToPrompt(
		buildFullVibePrompt({
			prompt: notesOnly || vibePrompt || selectedGenres.join(', '),
			genres: selectedGenres,
			antiVibe,
			language,
			maturity
		}),
		depth
	);

	try {
		const llm = await callLlm(vibeBundlePrompt, llmGenOpts());
		let bundle;
		try {
			bundle = parseGeminiVibeBundle(llm.text);
		} catch (parseErr: any) {
			console.error('full vibe json go boom', parseErr?.message || parseErr);
			throw new Error('full vibe model returned bad JSON — try again');
		}

		const tmdb = await searchTmdbPoster({
			searchQuery: bundle.watch.searchQuery || bundle.watch.title,
			releaseYear: bundle.watch.releaseYear,
			titleFallback: bundle.watch.title,
			mediaTypeHint: bundle.watch.mediaType,
			language
		});
		const tmdbId = tmdb?.id ?? 0;
		const tmdbKind = tmdb?.mediaType ?? mediaTypeToTmdb(bundle.watch.mediaType);
		const watch =
			tmdbId > 0
				? await fetchWatchProviders({
						tmdbId,
						mediaType: tmdbKind,
						region,
						title: bundle.watch.title
					})
				: { region, providers: [], watchLink: null };
		const trailerKey =
			tmdbId > 0
				? await fetchTmdbTrailerKey({ tmdbId, mediaType: tmdbKind, language })
				: null;

		const track = await lookupItunesTrack(bundle.music.searchQuery);
		const musicTitle = track?.title || bundle.music.title;
		const musicArtist = track?.artist || bundle.music.artist;
		const listen = songListenLinks({
			title: musicTitle,
			artist: musicArtist,
			appleUrl: track?.appleUrl
		});

		const snack = await resolveSnackPairing({
			name: bundle.snack.name,
			pitch: bundle.snack.pitch,
			kind: bundle.snack.kind
		});

		const packageRec = {
			title: bundle.vibeLabel || 'Full Vibe Package',
			cover: tmdb?.posterUrl || track?.cover || snack.thumb || '',
			pitch: `Your night-in starter pack for “${notesOnly || vibePrompt}”.`,
			mediaType: 'Vibe Package',
			kind: 'vibe' as const,
			vibeLabel: bundle.vibeLabel || 'Full Vibe',
			watch: {
				title: tmdb?.title || bundle.watch.title,
				cover: tmdb?.posterUrl || '',
				coverFallbacks: tmdb?.fallbackUrls || [],
				pitch: bundle.watch.matchReason,
				mediaType: bundle.watch.mediaType,
				seasonInfo: bundle.watch.releaseYear || tmdb?.year || undefined,
				rating: tmdb?.rating ?? undefined,
				criticScore: tmdb?.criticScore ?? tmdbCriticPercent(tmdb?.rating) ?? undefined,
				providers: watch.providers,
				watch_link: watch.watchLink,
				trailer_youtube_key: trailerKey || undefined,
				tmdb_id: tmdbId || undefined,
				kind: 'media' as const
			},
			music: {
				title: musicTitle,
				artist: musicArtist,
				cover: track?.cover || '',
				pitch: bundle.music.matchReason,
				mediaType: 'Song',
				preview_url: track?.previewUrl || undefined,
				listen_url: listen[0]?.url || undefined,
				providers: listen,
				track_id: track?.id || undefined,
				apple_url: track?.appleUrl || undefined,
				kind: 'song' as const
			},
			snack: {
				title: snack.name,
				cover: snack.thumb || '',
				pitch: snack.pitch,
				mediaType: snack.kind === 'drink' ? 'Drink' : 'Snack',
				watch_link: snack.recipeUrl,
				instructions: snack.instructions || undefined,
				kind: 'snack' as const
			}
		};

		return remember({
			ok: true,
			mocked: false,
			mode: 'fullvibe',
			params: {
				type: selectedType,
				types: selectedTypes,
				maturity,
				userGenres: selectedGenres,
				prompt: vibePrompt,
				language,
				region
			},
			recommendation: packageRec,
			recommendations: [packageRec]
		});
	} catch (e: any) {
		console.error('full vibe failed', e?.message || e);
		throw error(502, e?.message || 'full vibe recommendation failed');
	}
}
