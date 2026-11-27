// movies / tv / anime lane: tmdb similar-to → llm concierge → local catalog

import { fetchWatchProviders } from '$lib/server/tmdbProviders';
import { searchTmdbPoster } from '$lib/server/tmdbSearch';
import { findSimilarPicks } from '$lib/server/tmdbSimilar';
import { fetchTmdbTrailerKey } from '$lib/server/tmdbVideos';
import { yearInDecade } from '$lib/server/decade';
import { notesWeightBand } from '$lib/server/notesWeight';
import { kindLabel, pickManyFromCatalog, seasonInfo, type MediaFormat } from '$lib/server/catalog';
import { seasonCountAllowed, seasonsLabel } from '$lib/server/seriesLength';
import { tmdbCriticPercent } from '$lib/server/tmdbCriticScore';
import { passesMaturityGate } from '$lib/server/tmdbCertification';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import {
	llmGenOpts,
	resolveTvSeasons,
	movieRuntimeGate,
	REC_LIMIT,
	formatLabel,
	mediaTypeToTmdb,
	type RecommendContext
} from './shared';
import { parseGeminiRecs } from './parsers';
import { buildConciergePrompt } from './prompts';

function mediaLabelFromTmdb(mediaType: 'movie' | 'tv', types: MediaFormat[]): string {
	if (types.length === 1 && types[0] === 'anime') return 'Anime Series';
	if (types.includes('anime') && mediaType === 'tv') {
		// ambiguous — prefer Anime Series only when anime is the sole TV-ish format
		if (!types.includes('series')) return 'Anime Series';
	}
	if (mediaType === 'movie') return 'Movie';
	return 'TV Series';
}

function pitchForSimilar(opts: {
	pickTitle: string;
	referenceTitles: string[];
	overview: string;
	notes: string;
}): string {
	const refs =
		opts.referenceTitles.length <= 2
			? opts.referenceTitles.join(' and ')
			: `${opts.referenceTitles.slice(0, -1).join(', ')}, and ${opts.referenceTitles.at(-1)}`;
	const noteBit = opts.notes ? ` Plus you mentioned “${opts.notes.slice(0, 60)}”.` : '';
	const overviewBit = opts.overview
		? ` ${opts.overview.replace(/\s+/g, ' ').trim().slice(0, 160)}${opts.overview.length > 160 ? '…' : ''}`
		: '';
	return `If you liked ${refs}, try ${opts.pickTitle}.${noteBit}${overviewBit}`.trim();
}


	// —— Similar-to path: TMDB recommendations/similar ——
	// Skip when Notes are present and user weighted Notes over Similar-to (slider ≥ 60)
export async function trySimilarPicks(ctx: RecommendContext): Promise<Response | null> {
	const {
		selectedTypes,
		selectedType,
		decade,
		maturity,
		seriesLength,
		notesWeight,
		depth,
		selectedGenres,
		vibePrompt,
		region,
		language,
		runtimeBudget,
		excludeSet,
		likeTitles,
		notesOnly,
		remember
	} = ctx;

	const preferNotesOverSimilar =
		Boolean(notesOnly.trim()) && notesWeightBand(notesWeight) === 'notes';

	if (likeTitles.length && !preferNotesOverSimilar && depth !== 'hidden_gem') {
		try {
			const similars = await findSimilarPicks({
				likeTitles,
				types: selectedTypes,
				userGenres: selectedGenres,
				notes: notesOnly,
				limit: maturity && maturity !== 'mature' ? Math.min(REC_LIMIT + 5, 10) : REC_LIMIT,
				yearFrom: decade?.yearFrom ?? null,
				yearTo: decade?.yearTo ?? null,
				language
			});

			if (similars.length) {
				const gated = await Promise.all(
					similars.map(async (similar) => {
						const gate = await passesMaturityGate({
							tmdbId: similar.id,
							mediaType: similar.mediaType,
							maturity
						});
						return gate.ok ? { similar, certification: gate.certification } : null;
					})
				);
				const picks = gated
					.filter((x): x is { similar: (typeof similars)[number]; certification: string | null } =>
						Boolean(x)
					)
					.slice(0, REC_LIMIT);

				// All neighbors failed the rating gate — fall through to Gemini/catalog
				if (picks.length) {
					const recommendations = [];
					for (const { similar, certification } of picks) {
						if (excludeSet.has(similar.title.toLowerCase())) continue;
						const seasons = await resolveTvSeasons(
							similar.id,
							similar.mediaType,
							seriesLength,
							language
						);
						if (!seasons.ok) continue;

						const watch = await fetchWatchProviders({
							tmdbId: similar.id,
							mediaType: similar.mediaType,
							region,
							title: similar.title
						});
						const trailerKey = await fetchTmdbTrailerKey({
							tmdbId: similar.id,
							mediaType: similar.mediaType,
							language
						});
						const runtime = await movieRuntimeGate(
							similar.id,
							similar.mediaType,
							runtimeBudget,
							language
						);
						if (!runtime.ok) continue;
						const mediaType = mediaLabelFromTmdb(similar.mediaType, selectedTypes);
						const searchQuery = similar.year
							? `${similar.title} (${similar.year})`
							: similar.title;
						recommendations.push({
							title: similar.title,
							cover: similar.posterUrl || '',
							coverFallbacks: similar.fallbackUrls || [],
							genres: similar.genres,
							pitch: pitchForSimilar({
								pickTitle: similar.title,
								referenceTitles: similar.referenceTitles,
								overview: similar.overview,
								notes: notesOnly
							}),
							mediaType,
							seasonInfo: similar.year ? String(similar.year) : undefined,
							number_of_seasons: seasons.number_of_seasons || undefined,
							seasons_label: seasons.seasons_label || undefined,
							rating: similar.rating ?? undefined,
							criticScore:
								similar.criticScore ?? tmdbCriticPercent(similar.rating) ?? undefined,
							content_rating: certification || undefined,
							releaseYear: similar.year || undefined,
							searchQuery,
							tmdb_id: similar.id,
							media_type: selectedTypes.length === 1 ? selectedTypes[0] : undefined,
							trailer_youtube_key: trailerKey || undefined,
							region: watch.region,
							providers: watch.providers,
							watch_link: watch.watchLink,
							runtimeMinutes: runtime.minutes,
							likeTitle: similar.referenceTitle,
							likeTitles: similar.referenceTitles
						});
						if (recommendations.length >= REC_LIMIT) break;
					}

					if (recommendations.length) {
						return remember({
							ok: true,
							mocked: false,
							mode: 'similar',
							params: {
								type: selectedType,
								types: selectedTypes,
								decade: decade?.id || null,
								maturity,
								seriesLength,
								notesWeight,
								userGenres: selectedGenres,
								prompt: vibePrompt,
								likeTitles: similars[0].referenceTitles,
								likeTitle: similars[0].referenceTitle
							},
							recommendation: recommendations[0],
							recommendations
						});
					}
				}
			}
		} catch (e: any) {
			console.error('similar-to path failed, continuing', e?.message || e);
		}
	}

	return null;
}

	// —— Gemini path: full concierge pick + TMDB poster via searchQuery ——
export async function tryConciergePicks(ctx: RecommendContext): Promise<Response | null> {
	const {
		selectedTypes,
		selectedType,
		decade,
		maturity,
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
		conciergePromptText,
		remember
	} = ctx;

	if (hasAnyLlm()) {
		try {
			const prompt = buildConciergePrompt({
				types: selectedTypes,
				genres: selectedGenres,
				prompt: conciergePromptText || vibePrompt,
				likeTitles,
				decade,
				notesWeight,
				maturity,
				seriesLength,
				antiVibe,
				language,
				runtimeBudget,
				services: wantedServices,
				excludeTitles,
				depth
			});
			const llm = await callLlm(prompt, llmGenOpts());
			const parsedRecs = parseGeminiRecs(llm.text);
			if (!parsedRecs.length) throw new Error('gemini returned no recommendations');
			const decadeFiltered = decade
				? parsedRecs.filter((r) => yearInDecade(r.releaseYear, decade))
				: parsedRecs;
			const recs = (decadeFiltered.length ? decadeFiltered : parsedRecs).filter(
				(r) => r?.title && !excludeSet.has(String(r.title).toLowerCase())
			);

			// Sequential enrich — parallel TMDB fan-out was rate-limiting posters to initials
			const enriched = [];
			for (const rec of recs) {
				const tmdb = await searchTmdbPoster({
					searchQuery: rec.searchQuery || rec.title,
					releaseYear: rec.releaseYear,
					titleFallback: rec.title,
					mediaTypeHint: rec.mediaType,
					language
				});
				const tmdbId = tmdb?.id ?? 0;
				const tmdbKind = tmdb?.mediaType ?? mediaTypeToTmdb(rec.mediaType);
				const gate =
					tmdbId > 0
						? await passesMaturityGate({
								tmdbId,
								mediaType: tmdbKind,
								maturity
							})
						: { ok: true, certification: null as string | null };
				if (!gate.ok) continue;

				const seasons = await resolveTvSeasons(tmdbId, tmdbKind, seriesLength, language);
				if (!seasons.ok) continue;

				const watch =
					tmdbId > 0
						? await fetchWatchProviders({
								tmdbId,
								mediaType: tmdbKind,
								region,
								title: rec.title
							})
						: { region, providers: [], watchLink: null };
				const trailerKey =
					tmdbId > 0
						? await fetchTmdbTrailerKey({ tmdbId, mediaType: tmdbKind, language })
						: null;
				const runtime = await movieRuntimeGate(tmdbId, tmdbKind, runtimeBudget, language);
				if (!runtime.ok) continue;

				enriched.push({
					title: tmdb?.title || rec.title,
					cover: tmdb?.posterUrl || '',
					coverFallbacks: tmdb?.fallbackUrls || [],
					genres: rec.actualGenres,
					pitch: rec.matchReason,
					mediaType: rec.mediaType,
					seasonInfo: rec.releaseYear ? String(rec.releaseYear) : undefined,
					number_of_seasons: seasons.number_of_seasons || undefined,
					seasons_label: seasons.seasons_label || undefined,
					rating: tmdb?.rating ?? undefined,
					criticScore: tmdb?.criticScore ?? tmdbCriticPercent(tmdb?.rating) ?? undefined,
					content_rating: gate.certification || undefined,
					releaseYear: rec.releaseYear,
					searchQuery: rec.searchQuery,
					tmdb_id: tmdbId || undefined,
					media_type: selectedTypes.length === 1 ? selectedTypes[0] : undefined,
					trailer_youtube_key: trailerKey || undefined,
					region: watch.region,
					providers: watch.providers,
					watch_link: watch.watchLink,
					runtimeMinutes: runtime.minutes,
					likeTitle: likeLabel || undefined,
					likeTitles: likeTitles.length ? likeTitles : undefined
				});
			}

			const recommendations = enriched;
			if (!recommendations.length) throw new Error('all gemini picks failed maturity gate');

			return remember({
				ok: true,
				mocked: false,
				mode: likeTitles.length ? 'gemini-like' : 'gemini',
				params: {
					type: selectedType,
					types: selectedTypes,
					decade: decade?.id || null,
					maturity,
					seriesLength,
					notesWeight,
					userGenres: selectedGenres,
					prompt: vibePrompt,
					likeTitles: likeTitles.length ? likeTitles : undefined,
					likeTitle: likeTitle || undefined
				},
				recommendation: recommendations[0],
				recommendations
			});
		} catch (e: any) {
			console.error(
				'gemini concierge failed, catalog fallback',
				e?.message || e,
				e?.stack ? String(e.stack).slice(0, 200) : ''
			);
			// fall through to catalog
		}
	}

	return null;
}

	// —— Fallback: local catalog (no keys / gemini error) ——
export async function catalogPicks(ctx: RecommendContext): Promise<Response> {
	const {
		selectedTypes,
		selectedType,
		decade,
		maturity,
		seriesLength,
		notesWeight,
		selectedGenres,
		vibePrompt,
		region,
		language,
		excludeSet,
		likeTitles,
		likeTitle,
		likeLabel,
		conciergePromptText,
		remember
	} = ctx;

const catalogPrompt = conciergePromptText || vibePrompt;
const hits = pickManyFromCatalog(
	{
		types: selectedTypes,
		userGenres: selectedGenres,
		prompt: catalogPrompt,
		yearFrom: decade?.yearFrom ?? null,
		yearTo: decade?.yearTo ?? null,
		intent: {
			wantsSeries:
				seriesLength || /\b(1\s*season|episodes?|series)\b/i.test(catalogPrompt)
					? true
					: null,
			wantsMovie: /\b(movie|film)\b/i.test(catalogPrompt) ? true : null,
			maxSeasons:
				seriesLength === 'mini'
					? 1
					: seriesLength === 'short'
						? 3
						: /\b1\s*season\b/i.test(catalogPrompt)
							? 1
							: null,
			maxEpisodes: null,
			titleHint: null,
			likeTitle,
			likeTitles,
			keywords: catalogPrompt
				.toLowerCase()
				.split(/[^a-z0-9+]+/)
				.filter((w: string) => w.length > 2),
			matchReason: ''
		}
	},
	maturity && maturity !== 'mature' ? REC_LIMIT + 4 : REC_LIMIT
);

const catalogEnriched = [];
for (const hit of hits) {
		if (excludeSet.has(hit.title.toLowerCase())) continue;
		if (seriesLength && hit.seasons > 0 && !seasonCountAllowed(hit.seasons, seriesLength)) {
			continue;
		}

		const tmdb = await searchTmdbPoster({
			searchQuery: hit.title,
			releaseYear: String(hit.year),
			titleFallback: hit.title,
			mediaTypeHint: kindLabel(hit.kind),
			language
		});
		const tmdbId = tmdb?.id || hit.tmdbId;
		const tmdbKind = tmdb?.mediaType || hit.mediaType;
		const gate = tmdbId
			? await passesMaturityGate({
					tmdbId,
					mediaType: tmdbKind,
					maturity
				})
			: { ok: true, certification: null as string | null };
		if (!gate.ok) continue;

		const seasons = tmdbId
			? await resolveTvSeasons(tmdbId, tmdbKind, seriesLength, language)
			: {
					ok: seasonCountAllowed(hit.seasons || null, seriesLength),
					number_of_seasons: hit.seasons > 0 ? hit.seasons : null,
					seasons_label: seasonsLabel(hit.seasons > 0 ? hit.seasons : null)
				};
		if (!seasons.ok) continue;

		const watch = await fetchWatchProviders({
			tmdbId,
			mediaType: tmdbKind,
			region,
			title: hit.title
		});
		const trailerKey = tmdbId
			? await fetchTmdbTrailerKey({ tmdbId, mediaType: tmdbKind, language })
			: null;
		const pitch = likeTitles.length
			? `If you liked ${likeLabel}, ${hit.title} is a close neighbor in our local catalog.`
			: vibePrompt
				? `Because you asked for “${vibePrompt.slice(0, 80)}”, ${hit.title} fits from our catalog.`
				: `${hit.title} fits your ${formatLabel(selectedTypes)} filters.`;

			catalogEnriched.push({
				title: tmdb?.title || hit.title,
			cover: tmdb?.posterUrl || hit.cover,
			coverFallbacks: [
				...(tmdb?.fallbackUrls || []),
				...(tmdb?.posterUrl && hit.cover && hit.cover !== tmdb.posterUrl ? [hit.cover] : [])
			],
			genres: hit.genres,
			pitch,
			mediaType: kindLabel(hit.kind),
			seasonInfo: seasonInfo(hit),
			number_of_seasons:
				seasons.number_of_seasons || (hit.seasons > 0 ? hit.seasons : undefined),
			seasons_label:
				seasons.seasons_label ||
				seasonsLabel(hit.seasons > 0 ? hit.seasons : null) ||
				undefined,
			rating: tmdb?.rating ?? hit.rating,
			criticScore:
				tmdb?.criticScore ??
				tmdbCriticPercent(tmdb?.rating ?? hit.rating) ??
				undefined,
			content_rating: gate.certification || undefined,
			releaseYear: String(hit.year),
			searchQuery: hit.title,
			tmdb_id: tmdbId,
			media_type: hit.format,
			trailer_youtube_key: trailerKey || undefined,
			region: watch.region,
			providers: watch.providers,
			watch_link: watch.watchLink,
			likeTitle: likeLabel || undefined,
			likeTitles: likeTitles.length ? likeTitles : undefined
		});
		if (catalogEnriched.length >= REC_LIMIT) break;
}

const recommendations = catalogEnriched.slice(0, REC_LIMIT);

return remember({
	ok: true,
	mocked: true,
	mode: likeTitles.length ? 'catalog-like' : 'catalog',
	params: {
		type: selectedType,
		types: selectedTypes,
		decade: decade?.id || null,
		maturity,
		seriesLength,
		notesWeight,
		userGenres: selectedGenres,
		prompt: vibePrompt,
		likeTitles: likeTitles.length ? likeTitles : undefined,
		likeTitle: likeTitle || undefined
	},
	recommendation: recommendations[0],
	recommendations
});
}
