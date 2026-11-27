import { getContext, onMount, setContext } from 'svelte';
import { page } from '$app/state';
import { invalidateAll } from '$app/navigation';
import { deserialize } from '$app/forms';
import { withoutZflixUrl } from '$lib/watchLinks';
import { hydrateWatchRegion, normalizeRegion, writeStoredRegion } from '$lib/regions';
import { DEFAULT_LANGUAGE, normalizeLanguage } from '$lib/languages';
import {
	loadMusicPlatform,
	musicListenUrl,
	saveMusicPlatform,
	type MusicPlatform
} from '$lib/musicPlatform';
import { matchPercent, matchWhyChips } from '$lib/matchScore';
import { matchesResultEra, parseRecYear, type ResultEra } from '$lib/resultEra';
import { parseRuntimeBudget, runtimeAllowed, type RuntimeBudget } from '$lib/runtimeBudget';
import { itemOnMyServices, loadMyServices, parseServiceIds, saveMyServices } from '$lib/myServices';
import { applyNotThis, type NotThisSteer } from '$lib/notThis';
import { clockOnlySky, readTonightSky, skyHeadline, type TonightSky } from '$lib/tonightSky';
import { loadRecentVibes, pushRecentVibe, type RecentVibe } from '$lib/recentVibes';
import {
	loadIgnoredList,
	loadWatchlist,
	recLocalId,
	removeLocalTitle,
	saveIgnoredList,
	saveWatchlist,
	toLocalTitle,
	toggleLocalTitle,
	upsertLocalTitle,
	type LocalTitle
} from '$lib/localWatch';
import { buildVibeSearchParams, parseVibeSearchParams, vibeShareUrl } from '$lib/vibeUrl';
import { rollSurpriseMe } from '$lib/surpriseMe';
import { BOARD_GAMES_COMING_SOON, BOARD_GAMES_SOON_COPY } from '$lib/boardGamesGate';
import { ROBLOX_COMING_SOON, ROBLOX_SOON_COPY } from '$lib/robloxGate';
import { loadAuraList, saveAuraList, type AuraListItem } from '$lib/auraList';
import { formatLetterboxdChecklist } from '$lib/letterboxdExport';
import { ui, hydrateUiTheme, applyThemeToDocument } from '$lib/uiTheme.svelte';
import { SvelteSet } from 'svelte/reactivity';
import { parseRecDepth, REC_DEPTH_DEFAULT, type RecDepth } from '$lib/recDepth';
import { fetchWatchProviders, tmdbKindFromLabel } from '$lib/watchProviders';
import {
	itemGenres,
	songAppleUrl,
	isSongRec,
	isVibeRec,
	isWatchRec,
	previewKey,
	recSaveFormat
} from '$lib/home/recs';
import { letterboxdYearFrom, isLetterboxdMediaKind } from '$lib/home/letterboxdPicks';
import { cloudPlaylistsToAura, clonePlaylists } from '$lib/home/playlists';
import { formatClock } from '$lib/home/util';
import type { CloudPlaylistClient, Rec } from '$lib/home/types';
import {
	LANG_KEY,
	NOTES_WEIGHT_DEFAULT,
	LINK_COPIED_TOAST,
	FORMAT_OPTIONS,
	DECADE_OPTIONS,
	MATURITY_OPTIONS,
	PRICE_RANGE_OPTIONS,
	SERIES_LENGTH_OPTIONS,
	type ChipFormatId,
	type FormatId,
	ALL_MEDIA_GENRES,
	GENRES_BY_FORMAT
} from '$lib/home/options';

// all the page state + the stuff that pokes it, made once per page instance
export function createHomeState() {
	let uiTheme = $derived(ui.theme);
	let deskMode = $derived(ui.deskMode);
	let selectedTypes = $state<FormatId[]>([]);
	let selectedGenres = $state<string[]>([]);
	let vibePrompt = $state('');
	let antiVibe = $state('');
	let likeTitles = $state<string[]>([]);
	let notesWeight = $state(NOTES_WEIGHT_DEFAULT);
	let recDepth = $state<RecDepth>(REC_DEPTH_DEFAULT);
	let watchRegion = $state('US');
	let selectedLanguage = $state(DEFAULT_LANGUAGE);
	let selectedDecade = $state('');
	let selectedMaturity = $state('');
	let selectedPriceRange = $state('');
	let selectedPlatforms = $state<string[]>([]);
	let selectedSeasonCount = $state('');
	let selectedRuntime = $state<RuntimeBudget>('');
	let myServices = $state<string[]>([]);
	let musicPlatform = $state<MusicPlatform>('youtube_music');
	let tonightSky = $state<TonightSky | null>(null);
	let recentVibes = $state<RecentVibe[]>([]);
	let pinnedHeroId = $state<string | null>(null);
	let showAdvanced = $state(false);
	let isLoading = $state(false);
	let errMsg = $state('');
	let clockLabel = $state('');
	let playingPreview = $state<string | null>(null); // unique key per card
	let loadedCovers = new SvelteSet<string>();
	let shareToast = $state('');
	let shareToastTimer: ReturnType<typeof setTimeout> | null = null;
	// adding a clean zero-result fallback state so the UI never breaks when a query comes back empty
	let vibeMissed = $state(false);
	let auraList = $state<AuraListItem[]>([]);
	let ignoredList = $state<LocalTitle[]>([]);
	let watchlist = $state<LocalTitle[]>([]);
	let listsDrawer = $state(false);
	let resultEra = $state<ResultEra>('all');
	let viewMode = $state<'match' | 'list'>('match');
	// moving tabs to a bottom nav bar because making users reach to the top of their phone is terrible ux
	let mobilePane = $state<'vibe' | 'match' | 'list'>('vibe');

	function setMobilePane(pane: 'vibe' | 'match' | 'list') {
		mobilePane = pane;
		if (pane === 'match') viewMode = 'match';
		if (pane === 'list') viewMode = 'list';
	}
	// which pick the sticky save fab is aimed at (defaults to first result)
	let fabSaveIndex = $state(0);
	let showLoginPrompt = $state(false);
	// what to do after a successful popup login (stay on page — no /signin bounce)
	let authIntent = $state<'lists' | null>(null);
	let saveBusy = $state(false);
	// dropdown for picking which playlist to drop the saved item into
	let savePickerItem = $state<Rec | null>(null);
	let newPlaylistTitle = $state('');
	let playlistBusy = $state(false);
	let savingListId = $state<string | null>(null);

	function openLoginPrompt(intent: 'lists' | null = null) {
		authIntent = intent;
		showLoginPrompt = true;
	}

	function goToMyLists() {
		listsDrawer = false;
		viewMode = 'list';
		mobilePane = 'list';
	}

	function openMyLists() {
		if (session?.user) {
			goToMyLists();
			return;
		}
		openLoginPrompt('lists');
	}


	async function afterLoginSuccess() {
		if (authIntent === 'lists') goToMyLists();
		authIntent = null;
	}


	// optimistic playlist overlay so the picker can close before turso answers
	let playlistOverride = $state<CloudPlaylistClient[] | null>(null);

	let session = $derived(page.data.session);
	let cloudPlaylists = $derived(
		(playlistOverride ?? page.data.cloudPlaylists ?? []) as CloudPlaylistClient[]
	);
	let totalSavedCount = $derived(
		cloudPlaylists.reduce((n: number, p: CloudPlaylistClient) => n + (p.items?.length || 0), 0)
	);



	// exclusive format lanes (can't mix with movie/tv multi-select)
	let isSongs = $derived(selectedTypes.length === 1 && selectedTypes[0] === 'songs');
	let isGames = $derived(selectedTypes.length === 1 && selectedTypes[0] === 'games');
	let isBooks = $derived(selectedTypes.length === 1 && selectedTypes[0] === 'books');
	let isBoardGames = $derived(selectedTypes.length === 1 && selectedTypes[0] === 'boardgames');
	// bgg api is still pending approval, parking the tabletop lane so nothing half-broken ships
	let boardGamesSoon = $derived(isBoardGames && BOARD_GAMES_COMING_SOON);
	let isRoblox = $derived(selectedTypes.length === 1 && selectedTypes[0] === 'roblox');
	let robloxSoon = $derived(isRoblox && ROBLOX_COMING_SOON);
	let isFullVibe = $derived(selectedTypes.length === 1 && selectedTypes[0] === 'fullvibe');
	let isExclusiveLane = $derived(
		isSongs || isGames || isBooks || isBoardGames || isRoblox || isFullVibe
	);
	// only show the tmdb language stuff if we're actually looking at movies/tv/anime
	let isMediaLane = $derived(!isExclusiveLane);
	let showSeriesLength = $derived(
		selectedTypes.includes('series') && !isExclusiveLane
	);

	let results = $state<Rec[]>([]);

	let visibleResults = $derived.by(() => {
		const ignored = new Set(ignoredList.map((x) => x.id));
		// same title twice would blow up the keyed each, so first one wins
		const seen = new Set<string>();
		const matches = results.filter((item) => {
			const id = recLocalId(item);
			if (ignored.has(id) || seen.has(id)) return false;
			const year = parseRecYear(item.seasonInfo, item.title);
			if (!matchesResultEra(year, resultEra)) return false;
			const minutes =
				typeof item.runtimeMinutes === 'number'
					? item.runtimeMinutes
					: typeof item.playingTime === 'number'
						? item.playingTime
						: null;
			if (!runtimeAllowed(minutes, selectedRuntime)) return false;
			// services are a SOFT rank now, not a hard cut — never zero the pile
			seen.add(id);
			return true;
		});
		// soft rank: on-apps and higher match% float to the top (hero position)
		return matches.sort(rankVisible);
	});

	let visibleGenres = $derived.by(() => {
		if (isSongs) return GENRES_BY_FORMAT.songs;
		if (isGames) return GENRES_BY_FORMAT.games;
		if (isBooks) return GENRES_BY_FORMAT.books;
		if (isBoardGames) return GENRES_BY_FORMAT.boardgames;
		if (isRoblox) return GENRES_BY_FORMAT.roblox;
		if (isFullVibe) return ALL_MEDIA_GENRES;
		if (!selectedTypes.length) return ALL_MEDIA_GENRES;
		const set = new Set<string>();
		for (const t of selectedTypes) {
			if (t === 'fullvibe') continue;
			for (const g of GENRES_BY_FORMAT[t] || []) set.add(g);
		}
		return [...set];
	});

	let canSubmit = $derived(
		isFullVibe
			? Boolean(vibePrompt.trim()) || selectedGenres.length > 0
			: Boolean(vibePrompt.trim()) ||
					likeTitles.length > 0 ||
					selectedGenres.length > 0 ||
					selectedTypes.length > 0
	);

	let notesWeightLabel = $derived(
		notesWeight <= 35 ? 'Similar-to leads' : notesWeight <= 55 ? 'Balanced' : 'Notes lead'
	);

	/** Count of advanced-drawer filters that differ from defaults. */
	let activeAdvancedCount = $derived(
		(antiVibe.trim() ? 1 : 0) +
			(selectedDecade ? 1 : 0) +
			(notesWeight !== NOTES_WEIGHT_DEFAULT ? 1 : 0) +
			(selectedMaturity && isMediaLane ? 1 : 0) +
			(selectedLanguage !== DEFAULT_LANGUAGE && isMediaLane ? 1 : 0) +
			(selectedRuntime ? 1 : 0) +
			(myServices.length ? 1 : 0) +
			(recDepth !== REC_DEPTH_DEFAULT ? 1 : 0)
	);









	function primaryListenUrl(item: Rec): string {
		// mapping dynamic stream queries across music platforms so users aren't locked to apple music
		return musicListenUrl(musicPlatform, {
			title: item.title,
			artist: item.artist,
			appleUrl: songAppleUrl(item)
		});
	}













	function toggleTrailer(item: Rec) {
		const key = previewKey(item);
		playingPreview = playingPreview === key ? null : key;
	}


	function onCoverError(index: number) {
		results = results.map((r, j) => {
			if (j !== index) return r;
			if (r.cover) loadedCovers.delete(r.cover);
			const fallbacks = r.coverFallbacks?.length ? [...r.coverFallbacks] : [];
			if (fallbacks.length > 0) {
				const next = fallbacks.shift()!;
				return { ...r, cover: next, coverFallbacks: fallbacks, coverBroken: false };
			}
			return { ...r, coverBroken: true };
		});
	}

	function markCoverLoaded(url: string) {
		if (url) loadedCovers.add(url);
	}

	function normalizeRec(raw: Record<string, any> | null | undefined): Rec {
		// song vs game vs book vs board vs vibe package — backend field names wander a bit
		const kind: Rec['kind'] =
			raw?.kind === 'song' || raw?.mediaType === 'Song'
				? 'song'
				: raw?.kind === 'game' || raw?.mediaType === 'Game'
					? 'game'
					: raw?.kind === 'book' ||
						  raw?.mediaType === 'Book' ||
						  raw?.mediaType === 'Manga'
						? 'book'
						: raw?.kind === 'boardgame' || raw?.mediaType === 'Board Game'
							? 'boardgame'
							: raw?.kind === 'roblox' || raw?.mediaType === 'Roblox'
								? 'roblox'
								: raw?.kind === 'vibe' || raw?.mediaType === 'Vibe Package'
									? 'vibe'
									: raw?.kind === 'snack'
										? 'snack'
										: 'media';
		return {
			title: raw?.title || '???',
			cover: raw?.cover || raw?.poster_path || raw?.image || '',
			pitch: raw?.pitch || raw?.matchReason || raw?.overview || raw?.description || '',
			genres: raw?.genres || raw?.actualGenres || [],
			mediaType: raw?.mediaType,
			seasonInfo:
				raw?.seasonInfo ||
				(raw?.releaseYear
					? String(raw.releaseYear)
					: raw?.year
						? String(raw.year)
						: raw?.release_date
							? String(raw.release_date)
							: undefined),
			rating: raw?.rating ?? raw?.vote_average,
			criticScore:
				typeof raw?.criticScore === 'number'
					? raw.criticScore
					: typeof raw?.rtScore === 'number'
						? raw.rtScore
						: typeof raw?.tomatoMeter === 'number'
							? raw.tomatoMeter
							: undefined,
			providers: raw?.providers || [],
			region: raw?.region,
			watchLink: raw?.watch_link || raw?.watchLink || raw?.recipeUrl || null,
			likeTitle: raw?.likeTitle || (likeTitles.length ? likeTitles.join(', ') : undefined),
			likeTitles: raw?.likeTitles || (likeTitles.length ? likeTitles : undefined),
			coverFallbacks: Array.isArray(raw?.coverFallbacks)
				? raw.coverFallbacks.filter(Boolean)
				: [],
			coverBroken: false,
			artist: raw?.artist,
			author: raw?.author || raw?.creator || raw?.artist,
			creator: raw?.creator,
			kind,
			listen_url: withoutZflixUrl(raw?.listen_url) || withoutZflixUrl(raw?.zflix_url),
			preview_url: raw?.preview_url || raw?.previewUrl || undefined,
			track_id:
				typeof raw?.track_id === 'number'
					? raw.track_id
					: typeof raw?.trackId === 'number'
						? raw.trackId
						: undefined,
			tmdb_id:
				typeof raw?.tmdb_id === 'number'
					? raw.tmdb_id
					: typeof raw?.tmdbId === 'number'
						? raw.tmdbId
						: undefined,
			apple_url: raw?.apple_url || raw?.appleUrl || null,
			trailer_youtube_key: raw?.trailer_youtube_key || raw?.trailerYoutubeKey || undefined,
			content_rating: raw?.content_rating || raw?.contentRating || undefined,
			platforms: Array.isArray(raw?.platforms)
				? raw.platforms.map((p: any) => String(p)).filter(Boolean)
				: undefined,
			price_range: raw?.price_range || raw?.priceRange || undefined,
			priceLabel:
				typeof raw?.priceLabel === 'string' && raw.priceLabel.trim()
					? raw.priceLabel.trim()
					: undefined,
			store_name:
				typeof raw?.store_name === 'string' && raw.store_name.trim()
					? raw.store_name.trim()
					: typeof raw?.storeName === 'string' && raw.storeName.trim()
						? raw.storeName.trim()
						: undefined,
			storeLinks: Array.isArray(raw?.storeLinks)
				? raw.storeLinks
						.map((l: any) => ({
							platform: String(l?.platform || l?.store || '').trim(),
							url: String(l?.url || '').trim(),
							store: l?.store ? String(l.store).trim() : undefined
						}))
						.filter((l: { platform: string; url: string }) => l.platform && l.url)
				: undefined,
			number_of_seasons:
				typeof raw?.number_of_seasons === 'number'
					? raw.number_of_seasons
					: typeof raw?.numberOfSeasons === 'number'
						? raw.numberOfSeasons
						: undefined,
			seasons_label:
				typeof raw?.seasons_label === 'string' && raw.seasons_label.trim()
					? raw.seasons_label.trim()
					: typeof raw?.seasonsLabel === 'string' && raw.seasonsLabel.trim()
						? raw.seasonsLabel.trim()
						: undefined,
			complexity: raw?.complexity ? String(raw.complexity) : undefined,
			playingTime:
				typeof raw?.playingTime === 'number'
					? raw.playingTime
					: typeof raw?.playing_time === 'number'
						? raw.playing_time
						: undefined,
			runtimeMinutes:
				typeof raw?.runtimeMinutes === 'number'
					? raw.runtimeMinutes
					: typeof raw?.runtime === 'number'
						? raw.runtime
						: undefined,
			vibeLabel: raw?.vibeLabel ? String(raw.vibeLabel) : undefined,
			watch: raw?.watch ? normalizeRec(raw.watch) : undefined,
			music: raw?.music ? normalizeRec(raw.music) : undefined,
			snack: raw?.snack ? normalizeRec(raw.snack) : undefined
		};
	}

	function currentVibeState() {
		return {
			types: selectedTypes,
			genres: selectedGenres,
			vibe: vibePrompt,
			antiVibe,
			likes: likeTitles,
			decade: selectedDecade,
			maturity: selectedMaturity,
			priceRange: selectedPriceRange,
			platforms: selectedPlatforms,
			seriesLength: selectedSeasonCount,
			region: watchRegion,
			language: selectedLanguage,
			notesWeight,
			depth: recDepth,
			runtime: selectedRuntime,
			services: myServices
		};
	}

	function syncVibeUrl() {
		if (typeof window === 'undefined') return;
		const params = buildVibeSearchParams(currentVibeState());
		const qs = params.toString();
		const next = qs ? `${page.url.pathname}?${qs}` : page.url.pathname;
		const cur = `${page.url.pathname}${page.url.search}`;
		if (next === cur) return;
		// Query-only sync — avoid goto/replaceState resolve lint; keep scroll/focus
		history.replaceState(history.state, '', next);
	}

	// dropping a retro terminal toast notification so users actually know when their link was copied
	function showShareToast(msg: string) {
		shareToast = msg;
		if (shareToastTimer) clearTimeout(shareToastTimer);
		shareToastTimer = setTimeout(() => {
			shareToast = '';
			shareToastTimer = null;
		}, 3000);
	}

	async function copyVibeLink() {
		const url = vibeShareUrl(
			typeof window !== 'undefined' ? window.location.origin : page.url.origin,
			page.url.pathname,
			currentVibeState()
		);
		try {
			await navigator.clipboard.writeText(url);
			showShareToast(LINK_COPIED_TOAST);
			syncVibeUrl();
		} catch {
			try {
				const ta = document.createElement('textarea');
				ta.value = url;
				ta.setAttribute('readonly', '');
				ta.style.position = 'fixed';
				ta.style.left = '-9999px';
				document.body.appendChild(ta);
				ta.select();
				document.execCommand('copy');
				document.body.removeChild(ta);
				showShareToast(LINK_COPIED_TOAST);
				syncVibeUrl();
			} catch {
				showShareToast('Could not copy link');
			}
		}
	}



	function letterboxdPicksFromResults() {
		const picks: { title: string; year?: string }[] = [];
		for (const item of results) {
			if (item.kind === 'vibe' || item.mediaType === 'Vibe Package') {
				const w = item.watch;
				if (!w?.title?.trim()) continue;
				picks.push({
					title: w.title.trim(),
					year: letterboxdYearFrom(w.title, w.seasonInfo)
				});
				continue;
			}
			if (item.kind !== 'media') continue;
			if (!item.title?.trim()) continue;
			picks.push({
				title: item.title.trim(),
				year: letterboxdYearFrom(item.title, item.seasonInfo)
			});
		}
		return picks;
	}

	function letterboxdPicksFromAuraList() {
		return auraList
			.filter((x) => isLetterboxdMediaKind(x.kind, x.mediaType))
			.map((x) => ({
				title: x.title.trim(),
				year: letterboxdYearFrom(x.title, undefined, x.year)
			}))
			.filter((x) => x.title);
	}

	let letterboxdExportable = $derived(
		viewMode === 'list' ? letterboxdPicksFromAuraList().length > 0 : letterboxdPicksFromResults().length > 0
	);

	async function copyLetterboxdList() {
		if (!session?.user) {
			openLoginPrompt();
			return;
		}
		const picks = viewMode === 'list' ? letterboxdPicksFromAuraList() : letterboxdPicksFromResults();
		if (!picks.length) {
			showShareToast('Nothing to export');
			return;
		}
		const md = formatLetterboxdChecklist(picks);
		try {
			await navigator.clipboard.writeText(md);
			showShareToast('Copied for Letterboxd');
		} catch {
			try {
				const ta = document.createElement('textarea');
				ta.value = md;
				ta.setAttribute('readonly', '');
				ta.style.position = 'fixed';
				ta.style.left = '-9999px';
				document.body.appendChild(ta);
				ta.select();
				document.execCommand('copy');
				document.body.removeChild(ta);
				showShareToast('Copied for Letterboxd');
			} catch {
				showShareToast('Could not copy');
			}
		}
	}

	function applyVibeFromUrl(params: URLSearchParams): boolean {
		const parsed = parseVibeSearchParams(params);
		if (!parsed) return false;

		if (parsed.types?.length) {
			selectedTypes = parsed.types.filter(
				(t): t is FormatId =>
					t === 'fullvibe' || FORMAT_OPTIONS.some((f) => f.id === t)
			) as FormatId[];
		}
		if (parsed.genres?.length) selectedGenres = parsed.genres;
		if (parsed.vibe != null) vibePrompt = parsed.vibe;
		if (parsed.antiVibe != null) antiVibe = parsed.antiVibe;
		if (parsed.likes?.length) likeTitles = parsed.likes;
		if (parsed.decade != null) {
			selectedDecade = DECADE_OPTIONS.some((d) => d.id === parsed.decade)
				? parsed.decade
				: '';
		}
		if (parsed.maturity != null) {
			const m = parsed.maturity;
			selectedMaturity = MATURITY_OPTIONS.some((o) => o.id === m) ? m : '';
		}
		if (parsed.priceRange != null) {
			const p = parsed.priceRange;
			selectedPriceRange = PRICE_RANGE_OPTIONS.some((o) => o.id === p) ? p : '';
		}
		if (parsed.platforms?.length) selectedPlatforms = [...parsed.platforms];
		if (parsed.seriesLength != null) {
			const s = parsed.seriesLength;
			selectedSeasonCount = SERIES_LENGTH_OPTIONS.some((o) => o.id === s) ? s : '';
		}
		if (parsed.region) watchRegion = normalizeRegion(parsed.region);
		if (parsed.language) selectedLanguage = normalizeLanguage(parsed.language);
		if (parsed.notesWeight != null) notesWeight = parsed.notesWeight;
		if (parsed.depth) recDepth = parseRecDepth(parsed.depth);
		if (parsed.runtime) selectedRuntime = parseRuntimeBudget(parsed.runtime);
		if (parsed.services?.length) myServices = parseServiceIds(parsed.services);
		return true;
	}





	// when turso playlists land (or we optimistic-save), mirror them into the local vibe list ui
	$effect(() => {
		if (!page.data.session?.user) return;
		auraList = cloudPlaylistsToAura(cloudPlaylists);
	});



	function optimisticAddToPlaylist(listId: string, item: Rec): CloudPlaylistClient[] {
		const format = recSaveFormat(item);
		const titleKey = item.title.toLowerCase();
		return clonePlaylists(cloudPlaylists).map((pl) => {
			if (pl.id !== listId) return pl;
			if (pl.items.some((i) => i.title.toLowerCase() === titleKey)) return pl;
			return {
				...pl,
				items: [
					...pl.items,
					{
						id: `opt_${Date.now()}`,
						title: item.title,
						coverUrl: item.cover || '',
						format,
						description: item.pitch || null,
						providers: item.providers
					}
				]
			};
		});
	}

	function itemIsSaved(item: Rec): boolean {
		const title = item.title.toLowerCase();
		return auraList.some((x) => x.title.toLowerCase() === title);
	}

	function itemMatchPercent(item: Rec): number {
		return matchPercent({
			itemGenres: itemGenres(item),
			userGenres: selectedGenres,
			pitch: item.pitch,
			notes: vibePrompt,
			notesWeight
		});
	}

	function markSeen(item: Rec) {
		ignoredList = upsertLocalTitle(ignoredList, toLocalTitle(item));
		saveIgnoredList(ignoredList);
	}

	// everything the user already rejected — sent to the api so re-rolls stay progressive
	function excludedTitles(): string[] {
		const seen = new Set<string>();
		const out: string[] = [];
		for (const t of ignoredList) {
			const k = t.title.toLowerCase();
			if (k && !seen.has(k)) {
				seen.add(k);
				out.push(t.title);
			}
		}
		return out.slice(0, 40);
	}

	function toggleWatchlistItem(item: Rec) {
		watchlist = toggleLocalTitle(watchlist, toLocalTitle(item));
		saveWatchlist(watchlist);
	}

	function removeWatchlistItem(id: string) {
		watchlist = removeLocalTitle(watchlist, id);
		saveWatchlist(watchlist);
	}

	function restoreIgnored(id: string) {
		ignoredList = removeLocalTitle(ignoredList, id);
		saveIgnoredList(ignoredList);
	}

	function playlistShareUrl(slug: string) {
		return `${page.url.origin}/list/${slug}`;
	}

	async function copyPlaylistShare(slug: string) {
		const url = playlistShareUrl(slug);
		try {
			await navigator.clipboard.writeText(url);
			showShareToast(LINK_COPIED_TOAST);
		} catch {
			showShareToast(url);
		}
	}

	onMount(() => {
		if (!page.data.session?.user) {
			auraList = loadAuraList();
		}

		ignoredList = loadIgnoredList();
		watchlist = loadWatchlist();
		myServices = loadMyServices();
		musicPlatform = loadMusicPlatform();
		recentVibes = loadRecentVibes();
		tonightSky = clockOnlySky();

		try {
			watchRegion = hydrateWatchRegion();
		} catch {
			watchRegion = 'US';
		}

		try {
			const savedLang = localStorage.getItem(LANG_KEY);
			if (savedLang) selectedLanguage = normalizeLanguage(savedLang);
		} catch {
			/* shrug */
		}

		hydrateUiTheme();

		try {
			document.getElementById('aw-boot')?.setAttribute('hidden', '');
		} catch {
			/* shrug */
		}

		// warm cold-start serverless / match engine — fire and forget
		void fetch('/api/health').catch(() => {});

		const hadVibeParams = applyVibeFromUrl(new URLSearchParams(window.location.search));
		if (hadVibeParams && activeAdvancedCount > 0) {
			showAdvanced = true;
		}

		clockLabel = formatClock();
		const id = setInterval(() => {
			clockLabel = formatClock();
		}, 60_000);

		if (hadVibeParams) {
			// Shared vibe link — restore filters then auto-run
			queueMicrotask(() => {
				if (canSubmit) void findMyVibe();
			});
		}

		// bounce from /lists while logged out, or Discord return after "My lists"
		try {
			const params = new URLSearchParams(window.location.search);
			const wantsAuth = params.get('auth') === 'lists' || params.get('login') === 'lists';
			const afterLogin = sessionStorage.getItem('aurawatch_after_login');
			if (afterLogin === 'lists') sessionStorage.removeItem('aurawatch_after_login');
			if (page.data.session?.user && (wantsAuth || afterLogin === 'lists')) {
				goToMyLists();
			} else if (!page.data.session?.user && wantsAuth) {
				queueMicrotask(() => openLoginPrompt('lists'));
			}
			if (wantsAuth) {
				params.delete('auth');
				params.delete('login');
				const q = params.toString();
				history.replaceState({}, '', q ? `${window.location.pathname}?${q}` : window.location.pathname);
			}
		} catch {
			/* shrug */
		}

		return () => {
			clearInterval(id);
			if (shareToastTimer) clearTimeout(shareToastTimer);
		};
	});

	$effect(() => {
		applyThemeToDocument(uiTheme, deskMode);
	});

	function persistRegion(code?: string) {
		writeStoredRegion(code || watchRegion);
	}

	async function patchRecWatchRegion(item: Rec, region: string): Promise<Rec> {
		if (isVibeRec(item) && item.watch?.tmdb_id) {
			const watch = await fetchWatchProviders(
				tmdbKindFromLabel(item.watch.mediaType),
				item.watch.tmdb_id,
				region,
				item.watch.title
			);
			return {
				...item,
				region: watch.region,
				watch: {
					...item.watch,
					providers: watch.providers,
					region: watch.region,
					watchLink: watch.watchLink
				}
			};
		}
		if (!isWatchRec(item) || !item.tmdb_id) {
			return { ...item, region };
		}
		const watch = await fetchWatchProviders(
			tmdbKindFromLabel(item.mediaType),
			item.tmdb_id,
			region,
			item.title
		);
		return {
			...item,
			providers: watch.providers,
			region: watch.region,
			watchLink: watch.watchLink
		};
	}

	async function onWatchRegionChange(code: string) {
		watchRegion = normalizeRegion(code);
		persistRegion();
		if (!results.length) return;
		results = await Promise.all(results.map((item) => patchRecWatchRegion(item, watchRegion)));
	}

	function persistLanguage() {
		try {
			localStorage.setItem(LANG_KEY, normalizeLanguage(selectedLanguage));
		} catch {
			/* shrug */
		}
	}

	function toggleFormat(id: FormatId) {
		const exclusiveIds: FormatId[] = ['songs', 'games', 'books', 'boardgames', 'roblox'];
		const wasExclusive = exclusiveIds.includes(selectedTypes[0] as FormatId) && selectedTypes.length === 1;
		let next: FormatId[];
		if (exclusiveIds.includes(id)) next = [id];
		else if (wasExclusive) next = [id];
		else if (selectedTypes.includes(id)) next = selectedTypes.filter((t) => t !== id);
		else next = [...selectedTypes.filter((t) => t !== 'fullvibe'), id];

		selectedTypes = next;
		const nowExclusive = exclusiveIds.includes(next[0] as FormatId) && next.length === 1;
		const allowed = nowExclusive && next[0] !== 'fullvibe'
			? GENRES_BY_FORMAT[next[0] as ChipFormatId] || ALL_MEDIA_GENRES
			: next.length
				? [
						...new Set(
							next.flatMap((t) =>
								t === 'fullvibe' ? ALL_MEDIA_GENRES : GENRES_BY_FORMAT[t] || []
							)
						)
					]
				: ALL_MEDIA_GENRES;
		selectedGenres = selectedGenres.filter((g) => allowed.includes(g));
		if (wasExclusive !== nowExclusive || (wasExclusive && selectedTypes[0] !== next[0])) {
			likeTitles = [];
		}
		if (selectedTypes[0] !== 'games') {
			selectedPriceRange = '';
			selectedPlatforms = [];
		}
		if (!next.includes('series')) selectedSeasonCount = '';
	}

	function runFullVibe() {
		// glowing pill toggle — don't auto-fire, just flip into wildcard mode
		if (isFullVibe) {
			selectedTypes = [];
			return;
		}
		selectedTypes = ['fullvibe'];
		likeTitles = [];
		selectedPriceRange = '';
		selectedPlatforms = [];
		selectedSeasonCount = '';
		selectedMaturity = '';
	}

	function toggleGenre(g: string) {
		if (selectedGenres.includes(g)) {
			selectedGenres = selectedGenres.filter((x) => x !== g);
		} else {
			selectedGenres = [...selectedGenres, g];
		}
	}

	async function findMyVibe(e?: Event) {
		e?.preventDefault?.();
		errMsg = '';

		if (!canSubmit) {
			errMsg = 'pick a format, genres, a like-title, or add a note…';
			return;
		}

		// don't hit the api while tabletop/roblox is parked behind the gate
		if (boardGamesSoon) {
			errMsg = BOARD_GAMES_SOON_COPY.body;
			showShareToast(BOARD_GAMES_SOON_COPY.title);
			return;
		}
		if (robloxSoon) {
			errMsg = ROBLOX_SOON_COPY.body;
			showShareToast(ROBLOX_SOON_COPY.title);
			return;
		}

		isLoading = true;
		playingPreview = null;
		vibeMissed = false;
		// forcefully flipping the tab back to 'match' when they hit get picks so they aren't staring at their old lists wondering where the new stuff went
		viewMode = 'match';
		mobilePane = 'match';

		try {
			const res = await fetch('/api/recommend', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					types: selectedTypes,
					genres: selectedGenres,
					prompt: vibePrompt,
					antiVibe: antiVibe || undefined,
					likeTitles: likeTitles.length ? likeTitles : undefined,
					notesWeight,
					region: watchRegion,
					language: selectedLanguage,
					decade: selectedDecade || undefined,
					maturity: selectedMaturity || undefined,
					priceRange: selectedPriceRange || undefined,
					platforms: selectedPlatforms.length ? selectedPlatforms : undefined,
					seriesLength: selectedSeasonCount || undefined,
					runtime: selectedRuntime || undefined,
					services: myServices.length ? myServices : undefined,
					depth: recDepth,
					// never resurface what they already bounced or marked seen
					excludeTitles: excludedTitles()
				})
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				results = [];
				vibeMissed = true;
				errMsg = data?.message || data?.error || `request failed (${res.status})`;
				isLoading = false;
				return;
			}

			const list =
				Array.isArray(data.recommendations) && data.recommendations.length
					? data.recommendations
					: data.recommendation
						? [data.recommendation]
						: [];
			results = list.map((raw: Record<string, any>) => normalizeRec(raw));
			vibeMissed = results.length === 0;
			fabSaveIndex = 0;
			pinnedHeroId = null;
			if (results.length) {
				recentVibes = pushRecentVibe(recentVibes, {
					vibe: vibePrompt,
					types: selectedTypes,
					genres: selectedGenres,
					runtime: selectedRuntime || undefined,
					services: myServices.length ? myServices : undefined,
					likes: likeTitles.length ? likeTitles : undefined,
					antiVibe: antiVibe || undefined,
					decade: selectedDecade || undefined
				});
			}
			syncVibeUrl();
		} catch (err: any) {
			console.log('oops', err);
			results = [];
			vibeMissed = true;
			errMsg = err?.message || 'something went sideways';
		} finally {
			isLoading = false;
		}
	}

	function resetVibeFilters() {
		selectedGenres = [];
		vibePrompt = '';
		antiVibe = '';
		likeTitles = [];
		selectedDecade = '';
		selectedMaturity = '';
		selectedPriceRange = '';
		selectedPlatforms = [];
		selectedSeasonCount = '';
		selectedRuntime = '';
		notesWeight = NOTES_WEIGHT_DEFAULT;
		vibeMissed = false;
		results = [];
		errMsg = '';
		mobilePane = 'vibe';
		syncVibeUrl();
	}

	function onKeyDown(ev: KeyboardEvent) {
		// ctrl/cmd+enter — muscle memory from chat apps
		if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
			findMyVibe();
		}
	}

	async function surpriseMe() {
		// surprise me still shouldn't fire gated rolls until the token lands
		if (boardGamesSoon) {
			errMsg = BOARD_GAMES_SOON_COPY.body;
			showShareToast(BOARD_GAMES_SOON_COPY.title);
			return;
		}
		if (robloxSoon) {
			errMsg = ROBLOX_SOON_COPY.body;
			showShareToast(ROBLOX_SOON_COPY.title);
			return;
		}
		const roll = rollSurpriseMe(selectedTypes);
		viewMode = 'match';
		mobilePane = 'match';
		// Keep Format as-is — Surprise Me only randomizes vibe / light filters
		vibePrompt = roll.vibe;
		selectedGenres = roll.genres ? [...roll.genres] : [];
		likeTitles = [];
		selectedMaturity = roll.maturity || '';
		selectedPriceRange = roll.priceRange || '';
		selectedPlatforms = [];
		selectedSeasonCount = roll.seriesLength || '';
		selectedDecade = roll.decade || '';
		// surprise wipes the other filters, so the clock gets set either way instead of sticking
		selectedRuntime = tonightSky?.preferShort ? '90' : '';
		await findMyVibe();
	}

	async function surpriseFromSky() {
		const sky = await readTonightSky();
		tonightSky = sky;
		if (boardGamesSoon || robloxSoon) {
			await surpriseMe();
			return;
		}
		const roll = rollSurpriseMe(selectedTypes);
		viewMode = 'match';
		mobilePane = 'match';
		vibePrompt = `${sky.vibe}. ${roll.vibe}`;
		selectedGenres = roll.genres ? [...roll.genres] : [];
		likeTitles = [];
		selectedMaturity = roll.maturity || '';
		selectedPriceRange = roll.priceRange || '';
		selectedPlatforms = [];
		selectedSeasonCount = roll.seriesLength || '';
		selectedDecade = roll.decade || '';
		selectedRuntime = sky.preferShort ? '90' : '';
		showShareToast(`[SKY]: ${skyHeadline(sky)}`);
		await findMyVibe();
	}

	function toggleMyService(id: string) {
		myServices = myServices.includes(id)
			? myServices.filter((x) => x !== id)
			: [...myServices, id];
		saveMyServices(myServices);
	}

	function restoreRecent(entry: RecentVibe) {
		vibePrompt = entry.vibe;
		if (entry.types.length) {
			selectedTypes = entry.types.filter(
				(t): t is FormatId =>
					t === 'fullvibe' || FORMAT_OPTIONS.some((f) => f.id === t)
			) as FormatId[];
		}
		selectedGenres = [...entry.genres];
		if (entry.runtime) selectedRuntime = parseRuntimeBudget(entry.runtime);
		if (entry.services?.length) myServices = parseServiceIds(entry.services);
		if (entry.likes?.length) likeTitles = [...entry.likes];
		if (entry.antiVibe) antiVibe = entry.antiVibe;
		if (entry.decade) selectedDecade = entry.decade;
		void findMyVibe();
	}

	async function notThis(item: Rec, steer: NotThisSteer) {
		markSeen(item);
		const next = applyNotThis({			title: item.title,
			genres: itemGenres(item),
			prompt: vibePrompt,
			antiVibe,
			steer
		});
		vibePrompt = next.prompt;
		antiVibe = next.antiVibe;
		if (steer === 'shorter') selectedRuntime = selectedRuntime || '90';
		showShareToast(`[BOUNCE]: not ${item.title} — ${steer}`);
		await findMyVibe();
	}

	// anti-paralysis escape hatch: open the best fit's watch link and commit
	function decideForMe() {
		const pick = heroItem || visibleResults[0] || results[0];
		if (!pick) return;
		const url = heroWatchUrl(pick);
		if (url) {
			window.open(url, '_blank', 'noopener,noreferrer');
			showShareToast(`Tonight: ${pick.title}`);
		} else {
			showShareToast(`No stream link for ${pick.title}`);
		}
	}

	function itemWhyChips(item: Rec): string[] {
		return matchWhyChips({
			itemGenres: itemGenres(item),
			userGenres: selectedGenres,
			pitch: item.pitch,
			notes: vibePrompt,
			likeTitles
		});
	}

	// does this pick land on one of the user's pinned streaming apps?
	function itemOnApps(item: Rec): boolean {
		if (!myServices.length) return false;
		if (isWatchRec(item) && itemOnMyServices(item.providers, myServices)) return true;
		if (item.watch && itemOnMyServices(item.watch.providers, myServices)) return true;
		return false;
	}

	// rank: on-apps + higher match% first; keeps the hero pick honest
	function rankVisible(a: Rec, b: Rec): number {
		const aApps = itemOnApps(a) ? 1 : 0;
		const bApps = itemOnApps(b) ? 1 : 0;
		if (aApps !== bApps) return bApps - aApps;
		return itemMatchPercent(b) - itemMatchPercent(a);
	}

	async function toggleSave(item: Rec) {
		// guest? bounce them to login instead of stuffing localStorage forever
		if (!session?.user) {
			openLoginPrompt();
			return;
		}
		if (saveBusy) return;

		const wasOn = itemIsSaved(item);
		if (wasOn) {
			// already saved somewhere — yank matching titles across playlists
			saveBusy = true;
			const matches = auraList.filter((x) => x.title.toLowerCase() === item.title.toLowerCase());
			try {
				for (const m of matches) {
					const fd = new FormData();
					fd.set('itemId', m.id);
					await fetch('?/removeItem', { method: 'POST', body: fd });
				}
				showShareToast('Removed from playlists');
				await invalidateAll();
			} catch (e) {
				console.warn('cloud remove flopped', e);
				showShareToast('Couldn’t sync — try again');
			} finally {
				saveBusy = false;
			}
			return;
		}

		// open playlist picker instead of dumping into one big pile
		savePickerItem = item;
		newPlaylistTitle = '';
	}

	async function saveToPlaylist(listId: string) {
		const item = savePickerItem;
		if (!item || !session?.user || saveBusy) return;
		saveBusy = true;
		savingListId = listId;

		const format = recSaveFormat(item);
		const payload = {
			title: item.title,
			format: String(format),
			coverUrl: item.cover || '',
			description: item.pitch || '',
			listId,
			providers: item.providers?.length ? item.providers : undefined,
			metadata: {
				pitch: item.pitch || '',
				rating: item.rating ?? undefined,
				mediaType: item.mediaType || undefined,
				year: item.seasonInfo || undefined
			}
		};

		// slam the modal shut before turso roundtrips so save doesn't feel like dial-up
		const prevOverride = playlistOverride;
		playlistOverride = optimisticAddToPlaylist(listId, item);
		savePickerItem = null;
		showShareToast('Saved to playlist');

		try {
			const res = await fetch('/api/lists/save', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(payload)
			});
			const body = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(body?.message || 'save failed');
			await invalidateAll();
			playlistOverride = null;
		} catch (e) {
			console.warn('cloud save flopped', e);
			playlistOverride = prevOverride;
			showShareToast('Couldn’t sync — try again');
			savePickerItem = item;
		} finally {
			saveBusy = false;
			savingListId = null;
		}
	}

	async function createPlaylistAndMaybeSave() {
		if (!session?.user || playlistBusy) return;
		const title = newPlaylistTitle.trim();
		if (!title) {
			showShareToast('Name your playlist first');
			return;
		}
		playlistBusy = true;
		try {
			const pending = savePickerItem;
			if (pending) {
				const format = recSaveFormat(pending);
				const res = await fetch('/api/lists/save', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({
						title: pending.title,
						format: String(format),
						coverUrl: pending.cover || '',
						description: pending.pitch || '',
						listName: title,
						providers: pending.providers?.length ? pending.providers : undefined,
						metadata: {
							pitch: pending.pitch || '',
							rating: pending.rating ?? undefined,
							mediaType: pending.mediaType || undefined
						}
					})
				});
				const body = await res.json().catch(() => ({}));
				if (!res.ok) throw new Error(body?.message || 'save failed');
				newPlaylistTitle = '';
				savePickerItem = null;
				showShareToast('Saved to playlist');
				await invalidateAll();
				return;
			}

			const fd = new FormData();
			fd.set('title', title);
			const res = await fetch('?/createPlaylist', { method: 'POST', body: fd });
			const result = deserialize(await res.text());
			if (result.type !== 'success') throw new Error('create failed');
			newPlaylistTitle = '';
			showShareToast('Playlist created');
			await invalidateAll();
		} catch (e) {
			console.warn('create playlist flopped', e);
			showShareToast('Couldn’t create playlist');
		} finally {
			playlistBusy = false;
		}
	}

	async function createPlaylistOnly() {
		if (!session?.user || playlistBusy) return;
		const title = newPlaylistTitle.trim();
		if (!title) {
			showShareToast('Name your playlist first');
			return;
		}
		playlistBusy = true;
		const fd = new FormData();
		fd.set('title', title);
		try {
			const res = await fetch('?/createPlaylist', { method: 'POST', body: fd });
			const result = deserialize(await res.text());
			if (result.type !== 'success') throw new Error('create failed');
			newPlaylistTitle = '';
			showShareToast('Playlist created');
			await invalidateAll();
		} catch (e) {
			console.warn('create playlist flopped', e);
			showShareToast('Couldn’t create playlist');
		} finally {
			playlistBusy = false;
		}
	}

	let fabItem = $derived.by(() => {
		const pool = visibleResults.length ? visibleResults : results;
		if (!pool.length) return null;
		const i = Math.min(Math.max(fabSaveIndex, 0), pool.length - 1);
		return pool[i] || pool[0] || null;
	});

	// the one pick AuraWatch is committing to tonight — everything else is "or these"
	let heroItem = $derived.by(() => {
		if (!visibleResults.length) return null;
		if (pinnedHeroId) {
			const hit = visibleResults.find((x) => recLocalId(x) === pinnedHeroId);
			if (hit) return hit;
		}
		return visibleResults[0];
	});
	let alternates = $derived(
		heroItem ? visibleResults.filter((x) => recLocalId(x) !== recLocalId(heroItem!)) : visibleResults
	);

	function promoteToHero(item: Rec) {
		pinnedHeroId = recLocalId(item);
		fabSaveIndex = 0;
	}

	function heroWatchUrl(item: Rec): string | null {
		if (isSongRec(item)) return primaryListenUrl(item);
		if (item.music && isVibeRec(item)) return primaryListenUrl(item.music);
		if (item.watchLink) return item.watchLink;
		const p = item.providers?.find((x) => x?.url);
		if (p?.url) return p.url;
		if (item.watch?.watchLink) return item.watch.watchLink;
		const wp = item.watch?.providers?.find((x) => x?.url);
		if (wp?.url) return wp.url;
		return null;
	}

	function onMusicPlatformChange(platform: MusicPlatform) {
		musicPlatform = platform;
		saveMusicPlatform(platform);
	}


	let fabIsSaved = $derived.by(() => {
		const item = fabItem;
		if (!item) return false;
		return itemIsSaved(item);
	});

	function toggleFabSave() {
		if (!fabItem) return;
		void toggleSave(fabItem);
	}

	async function removeAuraItem(id: string) {
		if (!session?.user) {
			auraList = auraList.filter((x) => x.id !== id);
			saveAuraList(auraList);
			showShareToast('Removed from My List');
			return;
		}
		const fd = new FormData();
		fd.set('itemId', id);
		try {
			await fetch('?/removeItem', { method: 'POST', body: fd });
			await invalidateAll();
			showShareToast('Removed from playlist');
		} catch {
			showShareToast('Couldn’t remove — try again');
		}
	}


	return {
		get uiTheme() { return uiTheme; },
		get deskMode() { return deskMode; },
		get selectedTypes() { return selectedTypes; },
		set selectedTypes(v) { selectedTypes = v; },
		get selectedGenres() { return selectedGenres; },
		set selectedGenres(v) { selectedGenres = v; },
		get vibePrompt() { return vibePrompt; },
		set vibePrompt(v) { vibePrompt = v; },
		get antiVibe() { return antiVibe; },
		set antiVibe(v) { antiVibe = v; },
		get likeTitles() { return likeTitles; },
		set likeTitles(v) { likeTitles = v; },
		get notesWeight() { return notesWeight; },
		set notesWeight(v) { notesWeight = v; },
		get recDepth() { return recDepth; },
		set recDepth(v) { recDepth = v; },
		get watchRegion() { return watchRegion; },
		set watchRegion(v) { watchRegion = v; },
		get selectedLanguage() { return selectedLanguage; },
		set selectedLanguage(v) { selectedLanguage = v; },
		get selectedDecade() { return selectedDecade; },
		set selectedDecade(v) { selectedDecade = v; },
		get selectedMaturity() { return selectedMaturity; },
		set selectedMaturity(v) { selectedMaturity = v; },
		get selectedPriceRange() { return selectedPriceRange; },
		set selectedPriceRange(v) { selectedPriceRange = v; },
		get selectedPlatforms() { return selectedPlatforms; },
		set selectedPlatforms(v) { selectedPlatforms = v; },
		get selectedSeasonCount() { return selectedSeasonCount; },
		set selectedSeasonCount(v) { selectedSeasonCount = v; },
		get selectedRuntime() { return selectedRuntime; },
		set selectedRuntime(v) { selectedRuntime = v; },
		get myServices() { return myServices; },
		set myServices(v) { myServices = v; },
		get musicPlatform() { return musicPlatform; },
		set musicPlatform(v) { musicPlatform = v; },
		get tonightSky() { return tonightSky; },
		set tonightSky(v) { tonightSky = v; },
		get recentVibes() { return recentVibes; },
		set recentVibes(v) { recentVibes = v; },
		get pinnedHeroId() { return pinnedHeroId; },
		set pinnedHeroId(v) { pinnedHeroId = v; },
		get showAdvanced() { return showAdvanced; },
		set showAdvanced(v) { showAdvanced = v; },
		get isLoading() { return isLoading; },
		set isLoading(v) { isLoading = v; },
		get errMsg() { return errMsg; },
		set errMsg(v) { errMsg = v; },
		get clockLabel() { return clockLabel; },
		set clockLabel(v) { clockLabel = v; },
		get playingPreview() { return playingPreview; },
		set playingPreview(v) { playingPreview = v; },
		get loadedCovers() { return loadedCovers; },
		set loadedCovers(v) { loadedCovers = v; },
		get shareToast() { return shareToast; },
		set shareToast(v) { shareToast = v; },
		get vibeMissed() { return vibeMissed; },
		set vibeMissed(v) { vibeMissed = v; },
		get auraList() { return auraList; },
		set auraList(v) { auraList = v; },
		get ignoredList() { return ignoredList; },
		set ignoredList(v) { ignoredList = v; },
		get watchlist() { return watchlist; },
		set watchlist(v) { watchlist = v; },
		get listsDrawer() { return listsDrawer; },
		set listsDrawer(v) { listsDrawer = v; },
		get resultEra() { return resultEra; },
		set resultEra(v) { resultEra = v; },
		get viewMode() { return viewMode; },
		set viewMode(v) { viewMode = v; },
		get mobilePane() { return mobilePane; },
		set mobilePane(v) { mobilePane = v; },
		setMobilePane,
		get fabSaveIndex() { return fabSaveIndex; },
		set fabSaveIndex(v) { fabSaveIndex = v; },
		get showLoginPrompt() { return showLoginPrompt; },
		set showLoginPrompt(v) { showLoginPrompt = v; },
		get authIntent() { return authIntent; },
		set authIntent(v) { authIntent = v; },
		get saveBusy() { return saveBusy; },
		set saveBusy(v) { saveBusy = v; },
		get savePickerItem() { return savePickerItem; },
		set savePickerItem(v) { savePickerItem = v; },
		get newPlaylistTitle() { return newPlaylistTitle; },
		set newPlaylistTitle(v) { newPlaylistTitle = v; },
		get playlistBusy() { return playlistBusy; },
		set playlistBusy(v) { playlistBusy = v; },
		get savingListId() { return savingListId; },
		set savingListId(v) { savingListId = v; },
		openLoginPrompt,
		goToMyLists,
		openMyLists,
		afterLoginSuccess,
		get playlistOverride() { return playlistOverride; },
		set playlistOverride(v) { playlistOverride = v; },
		get session() { return session; },
		get cloudPlaylists() { return cloudPlaylists; },
		get totalSavedCount() { return totalSavedCount; },
		get isSongs() { return isSongs; },
		get isGames() { return isGames; },
		get isBooks() { return isBooks; },
		get isBoardGames() { return isBoardGames; },
		get boardGamesSoon() { return boardGamesSoon; },
		get isRoblox() { return isRoblox; },
		get robloxSoon() { return robloxSoon; },
		get isFullVibe() { return isFullVibe; },
		get isExclusiveLane() { return isExclusiveLane; },
		get isMediaLane() { return isMediaLane; },
		get showSeriesLength() { return showSeriesLength; },
		get results() { return results; },
		set results(v) { results = v; },
		get visibleResults() { return visibleResults; },
		get visibleGenres() { return visibleGenres; },
		get canSubmit() { return canSubmit; },
		get notesWeightLabel() { return notesWeightLabel; },
		get activeAdvancedCount() { return activeAdvancedCount; },
		primaryListenUrl,
		toggleTrailer,
		onCoverError,
		markCoverLoaded,
		normalizeRec,
		currentVibeState,
		syncVibeUrl,
		showShareToast,
		copyVibeLink,
		letterboxdPicksFromResults,
		letterboxdPicksFromAuraList,
		get letterboxdExportable() { return letterboxdExportable; },
		copyLetterboxdList,
		applyVibeFromUrl,
		optimisticAddToPlaylist,
		itemIsSaved,
		itemMatchPercent,
		markSeen,
		excludedTitles,
		toggleWatchlistItem,
		removeWatchlistItem,
		restoreIgnored,
		playlistShareUrl,
		copyPlaylistShare,
		persistRegion,
		patchRecWatchRegion,
		onWatchRegionChange,
		persistLanguage,
		toggleFormat,
		runFullVibe,
		toggleGenre,
		findMyVibe,
		resetVibeFilters,
		onKeyDown,
		surpriseMe,
		surpriseFromSky,
		toggleMyService,
		restoreRecent,
		notThis,
		decideForMe,
		itemWhyChips,
		itemOnApps,
		rankVisible,
		toggleSave,
		saveToPlaylist,
		createPlaylistAndMaybeSave,
		createPlaylistOnly,
		get fabItem() { return fabItem; },
		get heroItem() { return heroItem; },
		get alternates() { return alternates; },
		promoteToHero,
		heroWatchUrl,
		onMusicPlatformChange,
		get fabIsSaved() { return fabIsSaved; },
		toggleFabSave,
		removeAuraItem,
	};
}

export type HomeState = ReturnType<typeof createHomeState>;

const HOME_KEY = Symbol('home');

export function setHome(home: HomeState) {
	setContext(HOME_KEY, home);
	return home;
}

export function getHome(): HomeState {
	return getContext<HomeState>(HOME_KEY);
}
