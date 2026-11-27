import type { Rec } from '$lib/home/types';
import { PRICE_RANGE_BADGE } from '$lib/home/options';

/** Actual API genres only — never parrot user picks */
export function itemGenres(item: Rec): string[] {
	return item.genres?.length ? item.genres : [];
}

export function showCoverImg(item: Rec): boolean {
	return Boolean(item.cover) && !item.coverBroken;
}

export function itemMetaLine(item: Rec): string {
	const parts: string[] = [];
	// songs reuse seasonInfo for year-ish stuff, dont ask
	if (item.kind === 'song' || item.mediaType === 'Song') {
		if (item.artist) parts.push(item.artist);
		if (item.seasonInfo) parts.push(item.seasonInfo);
		return parts.join(' · ');
	}
	const isGame = item.kind === 'game' || item.mediaType === 'Game';
	const isBoard = item.kind === 'boardgame' || item.mediaType === 'Board Game';
	if (isGame || isBoard) {
		if (item.platforms?.length) parts.push(item.platforms.slice(0, 3).join(', '));
		else if (item.mediaType) parts.push(item.mediaType);
		if (item.seasonInfo) parts.push(item.seasonInfo);
		// scores render in the Metacritic-style breakdown row below
		return parts.join(' · ');
	}
	if (item.mediaType) parts.push(item.mediaType);
	if (item.seasonInfo) parts.push(item.seasonInfo);
	if (item.runtimeMinutes && item.runtimeMinutes > 0) {
		parts.push(`${item.runtimeMinutes}m`);
	}
	const seasonInfoHasSeasons = /season/i.test(item.seasonInfo || '');
	if (!seasonInfoHasSeasons) {
		if (item.seasons_label) parts.push(item.seasons_label);
		else if (item.number_of_seasons && item.number_of_seasons > 0) {
			parts.push(
				item.number_of_seasons === 1
					? '1 Season'
					: `${item.number_of_seasons} Seasons`
			);
		}
	}
	// age rating shown as badge — skip here
	if (item.rating != null) parts.push(`★ ${formatRating(item.rating)}`);
	// adding rotten tomatoes ratings next to the user score so users can see critic consensus at a glance
	if (
		item.criticScore != null &&
		item.kind !== 'roblox' &&
		item.kind !== 'book' &&
		item.mediaType !== 'Roblox' &&
		item.mediaType !== 'Book' &&
		item.mediaType !== 'Manga'
	) {
		parts.push(`🍅 ${Math.round(item.criticScore)}%`);
	}
	return parts.join(' · ');
}

export function hasScoreBreakdown(item: Rec): boolean {
	const gameOrBoard =
		item.kind === 'game' ||
		item.kind === 'boardgame' ||
		item.mediaType === 'Game' ||
		item.mediaType === 'Board Game';
	return gameOrBoard && (item.rating != null || item.criticScore != null);
}

export function criticBand(score: number): 'high' | 'mid' | 'low' {
	if (score >= 75) return 'high';
	if (score >= 50) return 'mid';
	return 'low';
}

export function criticLabel(item: Rec): string {
	return item.kind === 'boardgame' || item.mediaType === 'Board Game' ? 'Geek' : 'Critic';
}

export function likeLabel(item: Rec): string {
	if (item.likeTitles?.length) return `like ${item.likeTitles.join(' · ')}`;
	if (item.likeTitle) return `like ${item.likeTitle}`;
	// fallback badge text when gemini forgot the refs lol
	if (item.kind === 'song' || item.mediaType === 'Song') return 'song picks';
	if (item.kind === 'game' || item.mediaType === 'Game') return 'game picks';
	if (item.kind === 'book' || item.mediaType === 'Book' || item.mediaType === 'Manga')
		return 'book picks';
	if (item.kind === 'boardgame' || item.mediaType === 'Board Game') return 'tabletop picks';
	if (item.kind === 'roblox' || item.mediaType === 'Roblox') return 'roblox picks';
	if (item.kind === 'vibe') return item.vibeLabel || 'full vibe';
	return "tonight's pick";
}

export function songAppleUrl(item: Rec): string | null {
	if (item.apple_url) return item.apple_url;
	const apple = item.providers?.find(
		(p) => p.url && /apple\.com|itunes\.apple/i.test(p.name + p.url)
	);
	return apple?.url || null;
}

export function gameStoreLinks(item: Rec): Array<{ platform: string; url: string; store?: string }> {
	const raw = item.storeLinks?.length
		? item.storeLinks
		: (() => {
				const url = primaryGameUrl(item);
				const label =
					item.store_name ||
					item.providers?.find((p) => p.url)?.name ||
					'Store';
				return url ? [{ platform: label, url, store: label }] : [];
			})();
	return raw.filter((l) => !/amazon/i.test(l.platform || l.store || ''));
}

export function storeCtaLabel(link: { platform: string; store?: string }): string {
	const name = link.platform || link.store || 'Store';
	if (/roblox/i.test(name)) return 'Play on Roblox';
	return `View on ${name}`;
}

// grouping ireland with the uk and funneling all of mainland europe into the german store
export function getAmazonAffiliateLink(item: Rec, regionCode: string): string {
	const title = String(item.title || '').trim();
	const author = String(item.author || item.creator || item.artist || '').trim();
	const manga = /manga/i.test(item.mediaType || '');
	let searchText = title;
	let extra = '';

	if (isBookRec(item)) {
		// appending the author and locking the search to the stripbooks index so users get the actual book instead of a movie rental
		searchText = author ? `${title} ${author}` : `${title} ${manga ? 'manga' : 'book'}`;
		extra = '&i=stripbooks';
	} else if (isBoardRec(item)) {
		// adding category keywords to keep amazon search results precise
		if (!/board\s*game/i.test(title)) searchText = `${title} board game`;
	}

	const query = encodeURIComponent(searchText);
	const region = String(regionCode || '').trim().toUpperCase();

	if (region === 'GB' || region === 'IE') {
		return `https://www.amazon.co.uk/s?k=${query}${extra}&tag=chloechecksit-20`;
	}
	if (region === 'IT') {
		return `https://www.amazon.it/s?k=${query}${extra}&tag=chloechecksit-20`;
	}
	if (region === 'US') {
		return `https://www.amazon.com/s?k=${query}${extra}&tag=chloechecksit-20`;
	}

	const mainlandEurope = [
		'DE',
		'DK',
		'FR',
		'ES',
		'NL',
		'SE',
		'NO',
		'FI',
		'PL',
		'BE',
		'AT',
		'CH',
		'PT'
	];
	if (mainlandEurope.includes(region)) {
		return `https://www.amazon.de/s?k=${query}${extra}&tag=chloechecksit-21`;
	}

	return `https://www.amazon.com/s?k=${query}${extra}&tag=chloechecksit-20`;
}

export function primaryGameUrl(item: Rec): string {
	if (item.storeLinks?.[0]?.url) return item.storeLinks[0].url;
	if (item.listen_url) return item.listen_url;
	const withUrl = item.providers?.find((p) => p.url);
	if (withUrl?.url) return withUrl.url;
	return `https://www.igdb.com/search?type=1&q=${encodeURIComponent(item.title)}`;
}

// api sometimes sends kind, sometimes mediaType="Song" — either works
export function isSongRec(item: Rec): boolean {
	return item.kind === 'song' || item.mediaType === 'Song';
}

export function isGameRec(item: Rec): boolean {
	return item.kind === 'game' || item.mediaType === 'Game';
}

export function isBookRec(item: Rec): boolean {
	return (
		item.kind === 'book' || item.mediaType === 'Book' || item.mediaType === 'Manga'
	);
}

export function isBoardRec(item: Rec): boolean {
	return item.kind === 'boardgame' || item.mediaType === 'Board Game';
}

export function isRobloxRec(item: Rec): boolean {
	return item.kind === 'roblox' || item.mediaType === 'Roblox';
}

export function isVibeRec(item: Rec): boolean {
	return item.kind === 'vibe' || item.mediaType === 'Vibe Package';
}

// anything that lands on a streaming app rather than a store or a shelf
export function isWatchRec(item: Rec): boolean {
	return !(
		isSongRec(item) ||
		isGameRec(item) ||
		isBookRec(item) ||
		isBoardRec(item) ||
		isRobloxRec(item) ||
		isVibeRec(item)
	);
}

// binding audio preview source strictly to track id to prevent index desync during fast searches
export function previewKey(item: Rec) {
	if (item.track_id != null) return `track:${item.track_id}`;
	if (item.tmdb_id != null) return `tmdb:${item.tmdb_id}`;
	if (item.trailer_youtube_key) return `yt:${item.trailer_youtube_key}`;
	return `title:${item.title}|${item.artist || ''}|${item.mediaType || ''}`;
}

export function audioPreviewKey(item: Rec) {
	return item.track_id != null
		? `track:${item.track_id}`
		: `song:${item.artist || ''}|${item.title}|${item.preview_url || ''}`;
}

export function priceBadgeLabel(item: Rec): string | undefined {
	if (item.priceLabel) return item.priceLabel;
	const id = item.price_range;
	if (!id) return undefined;
	return PRICE_RANGE_BADGE[id] || id;
}

export function recSaveFormat(item: Rec): string {
	return item.kind === 'snack'
		? 'media'
		: String(item.kind || item.mediaType || 'media');
}

export function heroWatchLabel(item: Rec): string {
	if (isSongRec(item)) return 'Listen now';
	if (isBookRec(item)) return 'Find it';
	if (isGameRec(item) || isBoardRec(item) || isRobloxRec(item)) return 'Play it';
	return 'Watch now';
}

export function formatRating(n: number) {
	return Number.isInteger(n) ? String(n) : n.toFixed(1);
}
