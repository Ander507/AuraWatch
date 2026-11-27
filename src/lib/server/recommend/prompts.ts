// concierge prompt builders for songs, games, and movies/tv.
// books / board games / roblox / full vibe prompts live in ../extraFormatPrompts.ts

import { decadePromptLabel, type DecadeRange } from '$lib/server/decade';
import { buildWeightingBlock, notesWeightBand, parseNotesWeight } from '$lib/server/notesWeight';
import type { MediaFormat } from '$lib/server/catalog';
import { parsePlatforms, platformsPromptBlock, platformsStrictRule } from '$lib/gamePlatforms';
import { antiVibePromptBlock, antiVibeStrictRule, parseAntiVibe } from '$lib/server/antiVibe';
import {
	priceRangePromptBlock,
	priceRangeStrictRule,
	type PriceRangeId
} from '$lib/server/priceRange';
import {
	seriesLengthPromptBlock,
	seriesLengthStrictRule,
	type SeriesLengthId
} from '$lib/server/seriesLength';
import { maturityPromptBlock, maturityStrictRule, type MaturityLevel } from '$lib/server/maturity';
import { runtimePromptBlock, runtimeStrictRule, type RuntimeBudget } from '$lib/runtimeBudget';
import { servicesPromptBlock } from '$lib/myServices';
import { recDepthPromptBlock, recDepthStrictRule, type RecDepth } from '$lib/recDepth';
import { REC_LIMIT, formatLabel, allowedMediaTypes, languagePromptLine } from './shared';

export function buildMusicConciergePrompt(opts: {
	genres: string[];
	prompt: string;
	likeTitles?: string[];
	decade?: DecadeRange | null;
	notesWeight?: number;
	maturity?: MaturityLevel | null;
	antiVibe?: string;
	language?: string;
}) {
	const genres = opts.genres.join(', ') || 'None';
	const prompt = opts.prompt || '';
	const likes = (opts.likeTitles || []).map((t) => t.trim()).filter(Boolean);
	const likeLabel = likes.join(', ');
	const era = decadePromptLabel(opts.decade || null);
	const hasNotes = Boolean(prompt.trim());
	const weight = parseNotesWeight(opts.notesWeight);
	const band = notesWeightBand(weight);
	const maturity = opts.maturity ?? null;
	const maturityBlock = maturityPromptBlock(maturity, 'music');
	const maturityRule = maturityStrictRule(maturity, 'music');
	const anti = parseAntiVibe(opts.antiVibe);
	const antiBlock = antiVibePromptBlock(anti);
	const antiRule = antiVibeStrictRule(anti);

	let likeBlock = '';
	if (likes.length) {
		if (hasNotes && band === 'notes') {
			likeBlock = `
- Similar-to songs/artists (SECONDARY): ${likes.map((t) => `'${t}'`).join(', ')}
  Soft taste hints only. Notes/Vibe outrank structural similarity. Never return those exact tracks.`;
		} else if (hasNotes && band === 'balanced') {
			likeBlock = `
- Similar-to songs/artists (BALANCED): ${likes.map((t) => `'${t}'`).join(', ')}
  Fit both Notes vibe and these references. Never return those exact tracks.`;
		} else if (hasNotes && band === 'similar') {
			likeBlock = `
- Similar-to songs/artists (PRIMARY): ${likes.map((t) => `'${t}'`).join(', ')}
  Prefer neighbors of these references; Notes are a soft steer. Never return those exact tracks.`;
		} else {
			likeBlock = `
- Similar-to songs/artists (HARD): ${likes.map((t) => `'${t}'`).join(', ')}
  Recommend DIFFERENT songs in the same vibe/era/energy. Never return those exact tracks.`;
		}
	}

	const eraBlock = opts.decade
		? `
- Decade/Era (HARD): ${era}
  Every song's releaseYear MUST fall in ${opts.decade.yearFrom}–${opts.decade.yearTo}.`
		: `
- Decade/Era: Any`;

	const weightingBlock = buildWeightingBlock({
		weight,
		hasNotes,
		hasLikes: likes.length > 0,
		kind: 'music'
	});

	// keep the prompt strict or gemini invents fake b-sides
	return `
You are an expert music recommender (songs, not albums-as-products — pick specific tracks).
USER INPUT:
- Genres: ${genres}
- Vibe/Prompt (Notes): '${prompt || '(none)'}'${eraBlock}
${maturityBlock}
${antiBlock}${likeBlock}
${languagePromptLine(opts.language)}
${weightingBlock}

STRICT RULES:
1. Return real, searchable song titles with correct artist names.
2. Prefer well-known enough tracks that Apple Music / Spotify search will find them.
3. Diversity: don't recommend 5 songs by the same artist unless vibes demand it.
4. NO THIRD PERSON in matchReason — speak to the user.
5. searchQuery MUST be "Artist - Song Title" for lookup.
${hasNotes ? `6. Respect the PRIORITY WEIGHTING block above for Notes vs Similar-to.` : ''}
${opts.decade ? `${hasNotes ? '7' : '6'}. ERA: releaseYear MUST be between ${opts.decade.yearFrom} and ${opts.decade.yearTo} inclusive.` : ''}
${likes.length ? `${opts.decade ? (hasNotes ? '8' : '7') : hasNotes ? '7' : '6'}. SIMILAR-TO: neighbors of ${likeLabel}, not those tracks themselves.` : ''}
${maturityRule ? `${maturityRule}` : ''}
${antiRule ? `${antiRule}` : ''}

RESPONSE JSON FORMAT:
{
  "recommendations": [
    {
      "title": "Song Title",
      "artist": "Artist Name",
      "releaseYear": "YYYY",
      "actualGenres": ["Genre"],
      "matchReason": "Direct, 2-sentence pitch.",
      "searchQuery": "Artist - Song Title"
    }
  ]
}

Return exactly ${REC_LIMIT} distinct songs, best match first.
Output ONLY valid JSON. No markdown fences, no trailing commas, no comments.
`.trim();
}


export function buildGamesConciergePrompt(opts: {
	genres: string[];
	prompt: string;
	likeTitles?: string[];
	decade?: DecadeRange | null;
	notesWeight?: number;
	maturity?: MaturityLevel | null;
	priceRange?: PriceRangeId | null;
	antiVibe?: string;
	platforms?: string[];
	language?: string;
}) {
	const genres = opts.genres.join(', ') || 'None';
	const prompt = opts.prompt || '';
	const likes = (opts.likeTitles || []).map((t) => t.trim()).filter(Boolean);
	const likeLabel = likes.join(', ');
	const era = decadePromptLabel(opts.decade || null);
	const hasNotes = Boolean(prompt.trim());
	const weight = parseNotesWeight(opts.notesWeight);
	const band = notesWeightBand(weight);
	const maturity = opts.maturity ?? null;
	const maturityBlock = maturityPromptBlock(maturity, 'games');
	const maturityRule = maturityStrictRule(maturity, 'games');
	const priceRange = opts.priceRange ?? null;
	const priceBlock = priceRangePromptBlock(priceRange);
	const priceRule = priceRangeStrictRule(priceRange);
	const anti = parseAntiVibe(opts.antiVibe);
	const antiBlock = antiVibePromptBlock(anti);
	const antiRule = antiVibeStrictRule(anti);
	const platforms = parsePlatforms(opts.platforms);
	const platformBlock = platformsPromptBlock(platforms);
	const platformRule = platformsStrictRule(platforms);

	let likeBlock = '';
	if (likes.length) {
		if (hasNotes && band === 'notes') {
			likeBlock = `
- Similar-to games (SECONDARY): ${likes.map((t) => `'${t}'`).join(', ')}
  Soft taste hints only. Notes/Vibe outrank structural similarity. Never return those exact games.`;
		} else if (hasNotes && band === 'balanced') {
			likeBlock = `
- Similar-to games (BALANCED): ${likes.map((t) => `'${t}'`).join(', ')}
  Fit both Notes vibe and these references. Never return those exact games.`;
		} else if (hasNotes && band === 'similar') {
			likeBlock = `
- Similar-to games (PRIMARY): ${likes.map((t) => `'${t}'`).join(', ')}
  Prefer neighbors of these references; Notes are a soft steer. Never return those exact games.`;
		} else {
			likeBlock = `
- Similar-to games (HARD): ${likes.map((t) => `'${t}'`).join(', ')}
  Recommend DIFFERENT games in the same vibe/systems/audience. Never return those exact games.`;
		}
	}

	const eraBlock = opts.decade
		? `
- Decade/Era (HARD): ${era}
  Every game's first_release year MUST fall in ${opts.decade.yearFrom}–${opts.decade.yearTo}.`
		: `
- Decade/Era: Any`;

	const weightingBlock = buildWeightingBlock({
		weight,
		hasNotes,
		hasLikes: likes.length > 0,
		kind: 'media'
	});

	return `
You are an expert video game recommender (PC, console, and multiplayer titles).
USER INPUT:
- Genres: ${genres}
- Vibe/Prompt (Notes): '${prompt || '(none)'}'${eraBlock}
${maturityBlock}
${priceBlock}
${platformBlock}
${antiBlock}${likeBlock}
${languagePromptLine(opts.language)}
${weightingBlock}

VIBE TESTS (apply silently):
- "highly competitive tactical shooter" → titles like Counter-Strike 2, Valorant, Rainbow Six Siege — NOT story campaigns.
- "deep crafting, automation, user-generated content" → Minecraft (modded), Factorio, Satisfactory, Roblox — NOT linear shooters.
- Match gameplay loop and social mode, not just a shared genre tag.

STRICT RULES:
1. Return real, searchable game titles (main editions — not random DLC names unless the vibe demands it).
2. Prefer titles IGDB / Steam can resolve by exact name.
3. Diversity: don't recommend 5 near-identical clones unless vibes demand it.
4. NO THIRD PERSON in matchReason — speak to the user.
5. searchQuery MUST be "Exact Title (YYYY)" when year is known.
${hasNotes ? `6. Respect the PRIORITY WEIGHTING block above for Notes vs Similar-to.` : ''}
${opts.decade ? `${hasNotes ? '7' : '6'}. ERA: releaseYear MUST be between ${opts.decade.yearFrom} and ${opts.decade.yearTo} inclusive.` : ''}
${likes.length ? `${opts.decade ? (hasNotes ? '8' : '7') : hasNotes ? '7' : '6'}. SIMILAR-TO: neighbors of ${likeLabel}, not those games themselves.` : ''}
${maturityRule ? `${maturityRule}` : ''}
${priceRule ? `${priceRule}` : ''}
${platformRule ? `${platformRule}` : ''}
${antiRule ? `${antiRule}` : ''}

RESPONSE JSON FORMAT:
{
  "recommendations": [
    {
      "title": "Exact Game Title",
      "releaseYear": "YYYY",
      "actualGenres": ["Genre"],
      "matchReason": "Direct, 2-sentence pitch.",
      "searchQuery": "Exact Title (YYYY)"
    }
  ]
}

Return exactly ${REC_LIMIT} distinct games, best match first.
Output ONLY valid JSON. No markdown fences, no trailing commas, no comments.
`.trim();
}


export function buildConciergePrompt(opts: {
	types: MediaFormat[];
	genres: string[];
	prompt: string;
	likeTitles?: string[];
	decade?: DecadeRange | null;
	notesWeight?: number;
	maturity?: MaturityLevel | null;
	seriesLength?: SeriesLengthId | null;
	antiVibe?: string;
	language?: string;
	runtimeBudget?: RuntimeBudget;
	services?: string[];
	excludeTitles?: string[];
	depth?: RecDepth;
}) {
	const type = formatLabel(opts.types);
	const allowed = allowedMediaTypes(opts.types);
	const genres = opts.genres.join(', ') || 'None';
	const prompt = opts.prompt || '';
	const likes = (opts.likeTitles || []).map((t) => t.trim()).filter(Boolean);
	const likeLabel = likes.join(', ');
	const era = decadePromptLabel(opts.decade || null);
	const eraLine = opts.decade
		? `- Decade/Era (HARD): ${era} — every title's releaseYear MUST be ${opts.decade.yearFrom}–${opts.decade.yearTo}`
		: `- Decade/Era: Any`;
	const maturity = opts.maturity ?? null;
	const maturityLine = maturityPromptBlock(maturity, 'media');
	const maturityRule = maturityStrictRule(maturity, 'media');
	const wantsSeriesLength =
		Boolean(opts.seriesLength) &&
		(opts.types.includes('series') || opts.types.includes('anime'));
	const seriesLength = wantsSeriesLength ? opts.seriesLength ?? null : null;
	const seriesLengthLine = seriesLengthPromptBlock(seriesLength);
	const seriesLengthRule = seriesLengthStrictRule(seriesLength);
	const anti = parseAntiVibe(opts.antiVibe);
	const antiBlock = antiVibePromptBlock(anti);
	const antiRule = antiVibeStrictRule(anti);
	const runtimeBudget = opts.runtimeBudget || '';
	const runtimeLine = runtimePromptBlock(runtimeBudget);
	const runtimeRule = runtimeStrictRule(runtimeBudget);
	const servicesLine = servicesPromptBlock(opts.services || []);
	// titles the user already bounced or marked seen — never resurface
	const excludeTitles = (opts.excludeTitles || [])
		.map((t) => t.trim())
		.filter(Boolean)
		.slice(0, 40);
	const excludeLine = excludeTitles.length
		? `- Already rejected (HARD AVOID): ${excludeTitles.map((t) => `'${t}'`).join(', ')}. Do not return any of these.`
		: '';

	const hasNotes = Boolean(prompt.trim());
	const weight = parseNotesWeight(opts.notesWeight);
	const band = notesWeightBand(weight);

	const likeBlock = likes.length
		? hasNotes && band === 'notes'
			? `
- Similar-to titles (SECONDARY): ${likes.map((t) => `'${t}'`).join(', ')}
  Use these only as soft taste hints (tone/audience), NEVER as structural clones.
  NEVER return any of: ${likes.map((t) => `'${t}'`).join(', ')}.
  If a Similar-to title conflicts with Notes/Vibe, Notes WIN — pick for the vibe, not the reference's plot structure.`
			: hasNotes && band === 'balanced'
				? `
- Similar-to titles (BALANCED with Notes): ${likes.map((t) => `'${t}'`).join(', ')}
  Picks should fit Notes vibe AND feel like neighbors of these references.
  NEVER return any of: ${likes.map((t) => `'${t}'`).join(', ')}.`
				: hasNotes && band === 'similar'
					? `
- Similar-to titles (PRIMARY): ${likes.map((t) => `'${t}'`).join(', ')}
  Prefer structural/tonal neighbors of these references. Notes are a soft steer among them.
  NEVER return any of: ${likes.map((t) => `'${t}'`).join(', ')}.`
					: `
- Similar-to titles (HARD): ${likes.map((t) => `'${t}'`).join(', ')}
  You MUST recommend a DIFFERENT title that feels like these references (tone, structure, audience).
  NEVER return any of: ${likes.map((t) => `'${t}'`).join(', ')}. Prefer lesser-known neighbors over the usual top-10 lists.`
		: '';

	const weightingBlock = buildWeightingBlock({
		weight,
		hasNotes,
		hasLikes: likes.length > 0,
		kind: 'media'
	});

	const notesPrimary = hasNotes && (band === 'notes' || !likes.length);
	const notesBalanced = hasNotes && band === 'balanced' && likes.length > 0;
	const depth = opts.depth || 'balanced';
	const depthLine = recDepthPromptBlock(depth);
	const depthRule = recDepthStrictRule(depth);

	return `
You are an expert TV/Movie/Anime concierge.
USER INPUT: 
- Format: ${type} 
- Required Genres: ${genres}
${eraLine}
${maturityLine}
${seriesLengthLine}
${runtimeLine}
${servicesLine}
${excludeLine}
${antiBlock}
${depthLine}
- Vibe/Prompt (Notes): '${prompt || '(none)'}'${likeBlock}
${languagePromptLine(opts.language)}
${weightingBlock}

CHAIN OF THOUGHT (do this silently before answering — do not output the reasoning):
1. List hard constraints from Format + Required Genres + Decade/Era + Content rating${seriesLength ? ' + Series length' : ''}${anti ? ' + Anti-vibe exclusions' : ''}${hasNotes ? ' + Notes/Vibe' : ''}${likes.length ? ' + Similar-to titles' : ''}${depth === 'hidden_gem' ? ' + Obscurity' : ''}.
2. If Notes mention a song, artist, soundtrack, needle-drop, or "movies/shows with [song]", treat that as a HARD soundtrack constraint — recommend titles where that music is actually featured (or that artist's music is prominently used), not just the same vibe as the song.
3. Reject any title that fails a hard constraint (wrong format, wrong era/year, wrong content rating, wrong series length, hits anti-vibe, wrong soundtrack fit, wrong length, no thematic fit${hasNotes ? ', fails Notes/vibe when Notes are weighted high' : ''}${likes.length ? `, or is one of the reference titles` : ''}${depth === 'hidden_gem' ? ', or is a universally known blockbuster / all-time top-50 default' : ''}).
${depth === 'hidden_gem' ? '4. OVERRIDE POPULARITY BIAS before picking — skip blockbusters and all-time lists; hunt for niche, indie, or cult-classic matches.' : depth === 'popular' ? '4. Prefer recognizable, widely available titles when they fit the vibe.' : '4. OVERRIDE POPULARITY BIAS before picking — popular defaults are guilty until proven perfect.'}
${notesPrimary ? `5. Score every candidate first by Notes/vibe fit (including soundtrack fit). Similar-to may break ties only among equally on-vibe titles.` : notesBalanced ? `5. Score candidates on both Notes fit and Similar-to neighbor fit; keep both in play.` : likes.length ? `5. If Similar-to is set, prioritize thematic neighbors of those titles (same vibe/energy), not sequels of them. Use Notes as a soft bias when present.` : ''}

STRICT RULES:
${depth === 'hidden_gem' ? '1. OVERRIDE POPULARITY BIAS: Exclude universally known blockbuster titles or top 50 all-time entries. Do not default to Breaking Bad, Game of Thrones, Naruto, The Office, Stranger Things, or Marvel/Disney event films unless the user named them in Similar-to.' : '1. OVERRIDE POPULARITY BIAS: Do not default to Breaking Bad, Game of Thrones, or Naruto unless they perfectly match the Vibe/Prompt.'} 
2. MATCHING: If the user asks for 'Police, 911' and 'Romance', you MUST return a show centered on first responders with romantic subplots (e.g., 'The Rookie', '9-1-1', 'Castle'). 
3. SOUNDTRACKS: If Notes ask for movies/TV/anime featuring a specific song or artist (e.g. "movies with Nightcall", "shows with Radiohead", "films that use Where Is My Mind"), use your film/TV soundtrack knowledge to recommend titles where that music is prominently featured. Name the song/needle-drop in matchReason. Prefer accurate soundtrack placements over vibe-only neighbors.
4. Respect the PRIORITY WEIGHTING block above. When Notes weight is high, words like western, cowboy, horror, heist in Notes are non-negotiable — never recommend a title that ignores that vibe (e.g. do NOT suggest Dynasty for a cowboy/western request). Prefer on-theme titles even if less famous (e.g. Yellowstone, 1883, Justified, Godless for western TV).
5. NO THIRD PERSON: Write the 'matchReason' directly to the user (e.g., 'Because you wanted a police show with romance...'). Never say 'The user is looking for...'.${hasNotes ? ' Lead with how the pick matches Notes when Notes weight is high.' : ''}
6. actualGenres must be the title's REAL genres — never parrot Required Genres if the show does not have them.
7. searchQuery MUST be ONLY "Exact Title (YYYY)" — nothing else. No song names, artists, "featuring", or soundtrack notes (e.g. "Drive (2011)" not "Drive (2011) featuring Nightcall"). Put soundtrack details in matchReason only.
8. Respect Format strictly: every recommendation's mediaType MUST be one of the allowed formats (${allowed}). When Format lists multiple options (e.g. movie OR TV series), you may mix them across the list but each item must still match one allowed format. anime + "1 season"/episodes → Anime Series (not anime movie). series → TV Series. movie → Movie.
${opts.decade ? `9. ERA (HARD): releaseYear MUST be between ${opts.decade.yearFrom} and ${opts.decade.yearTo} inclusive. Prefer titles that premiered/released in that decade — do not stretch eras.` : ''}
${likes.length ? `${opts.decade ? '10' : '9'}. SIMILAR-TO: Recommend titles LIKE ${likeLabel}, not those titles themselves. Apply the PRIORITY WEIGHTING block when Notes are also present.` : ''}
${maturityRule ? `${maturityRule}` : ''}
${seriesLengthRule ? `${seriesLengthRule}` : ''}
${runtimeRule ? `${runtimeRule}` : ''}
${antiRule ? `${antiRule}` : ''}
${depthRule ? `${depthRule}` : ''}
${excludeTitles.length ? `EXCLUDE (HARD): Do not return any of: ${excludeTitles.map((t) => `'${t}'`).join(', ')}. The user already rejected these.` : ''}

RESPONSE JSON FORMAT:
{
  "recommendations": [
    {
      "title": "Exact Title",
      "releaseYear": "YYYY",
      "mediaType": "TV Series",
      "actualGenres": ["Real Genre 1", "Real Genre 2"],
      "matchReason": "Direct, 2-sentence pitch.",
      "searchQuery": "Exact Title (YYYY) for accurate poster search"
    }
  ]
}

Return exactly ${REC_LIMIT} distinct recommendations, best match first.
Output ONLY valid JSON. No markdown fences, no trailing commas, no comments. mediaType must be one of: ${allowed}.
`.trim();
}
