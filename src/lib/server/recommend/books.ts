// books & manga lane

import { error } from '@sveltejs/kit';
import { bookReadLinks, lookupBookOrManga } from '$lib/server/openLibrarySearch';
import { buildBooksConciergePrompt, parseGeminiBookRecs } from '$lib/server/extraFormatPrompts';
import { applyRecDepthToPrompt } from '$lib/recDepth';
import { callLlm, hasAnyLlm } from '$lib/server/llm';
import { llmGenOpts, REC_LIMIT, type RecommendContext } from './shared';

// books & manga = gemini titles → open library covers (jikan/anilist if manga blanks)
export async function recommendBooks(ctx: RecommendContext): Promise<Response> {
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
		throw error(503, 'book recommendations need GEMINI_API_KEYS configured');
	}

	const booksPrompt = applyRecDepthToPrompt(
		buildBooksConciergePrompt({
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
		const llm = await callLlm(booksPrompt, llmGenOpts());
		let bookRecs;
		try {
			bookRecs = parseGeminiBookRecs(llm.text);
		} catch (parseErr: any) {
			console.error('book json go boom', parseErr?.message || parseErr);
			throw new Error('books model returned bad JSON — try again');
		}
		if (!bookRecs.length) throw new Error('gemini returned no books');

		const recommendations = [];
		for (const rec of bookRecs) {
			const hit = await lookupBookOrManga({
				searchQuery: rec.searchQuery || rec.title,
				title: rec.title,
				hint: rec.mediaType
			});
			const title = hit?.title || rec.title;
			const author = hit?.author || rec.author;
			const links = hit
				? bookReadLinks(hit)
				: [
						{
							name: 'Open Library',
							url: `https://openlibrary.org/search?q=${encodeURIComponent(rec.searchQuery || rec.title)}`,
							logo: null as string | null
						}
					];

			recommendations.push({
				title,
				artist: author,
				cover: hit?.coverUrl || '',
				genres: rec.actualGenres,
				pitch: rec.matchReason,
				mediaType: hit?.kind === 'manga' || rec.mediaType === 'Manga' ? 'Manga' : 'Book',
				seasonInfo: hit?.year || rec.releaseYear || undefined,
				releaseYear: hit?.year || rec.releaseYear || undefined,
				searchQuery: rec.searchQuery,
				providers: links,
				watch_link: links[0]?.url || null,
				listen_url: links[0]?.url || null,
				likeTitle: likeLabel || undefined,
				likeTitles: likeTitles.length ? likeTitles : undefined,
				kind: 'book' as const,
				source: hit?.source
			});
			if (recommendations.length >= REC_LIMIT) break;
		}

		if (!recommendations.length) throw new Error('no books resolved');

		return remember({
			ok: true,
			mocked: false,
			mode: 'books',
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
		console.error('book recommend failed', e?.message || e);
		throw error(502, e?.message || 'book recommendation failed');
	}
}
