import type { WatchProviderItem } from '$lib/watchProviderTypes';
import type { AuraListItem } from '$lib/auraList';

export type CloudPlaylistClient = {
	id: string;
	slug: string;
	title: string;
	items: Array<{
		id: string;
		title: string;
		coverUrl?: string | null;
		format?: string;
		description?: string | null;
		providers?: AuraListItem['providers'];
	}>;
};

export type Provider = WatchProviderItem;

export type Rec = {
	title: string;
	cover: string;
	pitch: string;
	genres?: string[];
	mediaType?: string;
	seasonInfo?: string;
	number_of_seasons?: number;
	seasons_label?: string;
	rating?: number;
	providers?: Provider[];
	region?: string;
	watchLink?: string | null;
	likeTitle?: string;
	likeTitles?: string[];
	coverFallbacks?: string[];
	coverBroken?: boolean;
	artist?: string;
	author?: string;
	creator?: string;
	kind?: 'song' | 'media' | 'game' | 'book' | 'boardgame' | 'roblox' | 'vibe' | 'snack';
	listen_url?: string;
	preview_url?: string;
	track_id?: number;
	tmdb_id?: number;
	apple_url?: string | null;
	trailer_youtube_key?: string;
	content_rating?: string;
	platforms?: string[];
	price_range?: string;
	priceLabel?: string;
	store_name?: string;
	storeLinks?: Array<{ platform: string; url: string; store?: string }>;
	complexity?: string;
	playingTime?: number;
	runtimeMinutes?: number;
	criticScore?: number;
	vibeLabel?: string;
	watch?: Rec;
	music?: Rec;
	snack?: Rec;
};
