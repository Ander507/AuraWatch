
export const LANG_KEY = 'aurawatch_language';
export const NOTES_WEIGHT_DEFAULT = 70;
export const LINK_COPIED_TOAST = '[SYSTEM]: Link copied to clipboard successfully.';

export const FORMAT_OPTIONS = [
	{ id: 'movie' as const, label: 'Movies' },
	{ id: 'series' as const, label: 'TV Series' },
	{ id: 'anime' as const, label: 'Anime' },
	{ id: 'songs' as const, label: 'Songs' },
	{ id: 'games' as const, label: 'Games' },
	{ id: 'books' as const, label: 'Books & Manga' },
	{ id: 'boardgames' as const, label: 'Board Games' },
	{ id: 'roblox' as const, label: 'Roblox' }
];

export const DECADE_OPTIONS = [
	{ id: '' as const, label: 'Any' },
	{ id: '1980s' as const, label: '1980s' },
	{ id: '1990s' as const, label: '1990s' },
	{ id: '2000s' as const, label: '2000s' },
	{ id: '2010s' as const, label: '2010s' },
	{ id: '2020s' as const, label: '2020s' }
];

export const MATURITY_OPTIONS = [
	{ id: '' as const, label: 'Any', mediaCerts: 'All', gameCerts: 'All', songCerts: 'All' },
	{
		id: 'family' as const,
		label: 'Family',
		mediaCerts: 'G · PG',
		gameCerts: 'E · E10+',
		songCerts: 'Clean'
	},
	{
		id: 'teen' as const,
		label: 'Teen',
		mediaCerts: '≤ PG-13',
		gameCerts: '≤ T',
		songCerts: 'Mild'
	},
	{
		id: 'mature' as const,
		label: 'Mature',
		mediaCerts: 'R · TV-MA',
		gameCerts: 'M · AO',
		songCerts: 'Explicit'
	}
];

export const PRICE_RANGE_OPTIONS = [
	{ id: '' as const, label: 'Any', hint: 'All prices' },
	{ id: 'free' as const, label: 'Free', hint: '$0' },
	{ id: 'under20' as const, label: '<$20', hint: 'Indie / Budget' },
	{ id: 'mid' as const, label: '$20–$45', hint: 'Mid-tier' },
	{ id: 'aaa' as const, label: '$50+', hint: 'AAA' }
];

export const PRICE_RANGE_BADGE: Record<string, string> = {
	free: 'Free to Play',
	under20: 'Under $20',
	mid: '$20–$45',
	aaa: 'AAA'
};

export const SERIES_LENGTH_OPTIONS = [
	{ id: '' as const, label: 'Any', hint: 'Any length' },
	{ id: 'mini' as const, label: '1 Season', hint: 'Miniseries' },
	{ id: 'short' as const, label: '2–3', hint: 'Short run' },
	{ id: 'medium' as const, label: '4–7', hint: 'Solid run' },
	{ id: 'binge' as const, label: '8+', hint: 'Long binge' }
];

export type ChipFormatId = (typeof FORMAT_OPTIONS)[number]['id'];
export type FormatId = ChipFormatId | 'fullvibe';

export const ALL_MEDIA_GENRES = [
	'Action',
	'Comedy',
	'Drama',
	'Horror',
	'Psychological',
	'Sci-Fi',
	'Thriller',
	'Romance',
	'Fantasy',
	'Mystery',
	'Crime',
	'Western',
	'Slice of Life'
];

export const GENRES_BY_FORMAT: Record<ChipFormatId, string[]> = {
	movie: [
		'Action',
		'Comedy',
		'Drama',
		'Horror',
		'Thriller',
		'Sci-Fi',
		'Romance',
		'Crime',
		'Western',
		'Documentary',
		'Fantasy',
		'Mystery',
		'Adventure'
	],
	series: [
		'Drama',
		'Comedy',
		'Crime',
		'Thriller',
		'Sci-Fi',
		'Horror',
		'Mystery',
		'Western',
		'Documentary',
		'Heist',
		'Political',
		'Medical',
		'Romance'
	],
	anime: [
		'Action',
		'Romance',
		'Drama',
		'Comedy',
		'Horror',
		'Psychological',
		'Sci-Fi',
		'Fantasy',
		'Mystery',
		'Slice of Life',
		'Supernatural',
		'Shojo',
		'Shonen',
		'Seinen',
		'Isekai',
		'Mecha',
		'School',
		'Super Power'
	],
	songs: [
		'Pop',
		'Rock',
		'Hip-Hop',
		'R&B',
		'Indie',
		'Electronic',
		'Metal',
		'Jazz',
		'Folk',
		'Country',
		'Punk',
		'Soul',
		'Alternative',
		'K-Pop'
	],
	games: [
		'RPG',
		'FPS',
		'Sandbox',
		'Strategy',
		'Simulation',
		'Adventure',
		'Horror',
		'Platformer',
		'Puzzle',
		'Sports',
		'Racing',
		'Fighting',
		'MOBA',
		'Roguelike',
		'Survival',
		'Indie',
		'Open World',
		'Co-op',
		'Competitive'
	],
	books: [
		'Fantasy',
		'Sci-Fi',
		'Romance',
		'Mystery',
		'Thriller',
		'Horror',
		'Literary',
		'Nonfiction',
		'Memoir',
		'Manga',
		'Shonen',
		'Shojo',
		'Seinen',
		'Slice of Life',
		'Historical',
		'Graphic Novel'
	],
	boardgames: [
		'Strategy',
		'Party',
		'Co-op',
		'Legacy',
		'Deckbuilding',
		'Worker Placement',
		'Area Control',
		'Social Deduction',
		'Family',
		'Solo',
		'2-Player',
		'Euro',
		'Ameritrash',
		'Campaign',
		'Light',
		'Heavy'
	],
	roblox: [
		'Obby',
		'Parkour',
		'Roleplay',
		'Tycoon',
		'Simulator',
		'Horror',
		'Survival',
		'PvP',
		'Fighting',
		'Story',
		'Adventure',
		'Pet',
		'Racing',
		'Social',
		'Fashion',
		'Tower Defense'
	]
};
