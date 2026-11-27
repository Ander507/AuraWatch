<script lang="ts">
	import CardQuickActions from './CardQuickActions.svelte';
	import WatchProviders from '$lib/components/WatchProviders.svelte';
	import type { Rec } from '$lib/home/types';
	import {
		itemGenres,
		itemMetaLine,
		isSongRec,
		isGameRec,
		isBookRec,
		isBoardRec,
		isRobloxRec,
		isVibeRec,
		priceBadgeLabel,
		likeLabel,
		showCoverImg,
		audioPreviewKey,
		hasScoreBreakdown,
		criticBand,
		criticLabel,
		formatRating,
		previewKey,
		gameStoreLinks,
		storeCtaLabel,
		isWatchRec,
		getAmazonAffiliateLink
	} from '$lib/home/recs';
	import { desktopCardEntrance } from '$lib/animations/desktop';
	import { platformLabel } from '$lib/musicPlatform';
	import { coverFallbackStyle, mediaInitials } from '$lib/mediaInitials';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();

	let { item, visI }: { item: Rec; visI: number } = $props();
	let i = $derived(home.results.indexOf(item));
	let genres = $derived(itemGenres(item));
	let meta = $derived(itemMetaLine(item));
	let song = $derived(isSongRec(item));
	let game = $derived(isGameRec(item));
	let book = $derived(isBookRec(item));
	let board = $derived(isBoardRec(item));
	let roblox = $derived(isRobloxRec(item));
	let vibe = $derived(isVibeRec(item));
	let priceBadge = $derived(game ? priceBadgeLabel(item) : undefined);
	let saved = $derived(home.itemIsSaved(item));
</script>

<article
	class="rec-card alt-card"
	class:vibe-package={vibe}
	{@attach home.uiTheme === 'desktop' && desktopCardEntrance(visI)}
	onpointerenter={() => (home.fabSaveIndex = visI)}
	onfocusin={() => (home.fabSaveIndex = visI)}
>
	{#if vibe && item.watch && item.music && item.snack}
		<!-- cohesive night-in package card -->
		<div class="vibe-pack">
			<div class="vibe-pack-head">
				<CardQuickActions {item} compact />
				<p class="rec-label">{likeLabel(item)}</p>
				<div class="rec-title-row">
					<h2 class="rec-title">{item.vibeLabel || item.title}</h2>
					<button
						type="button"
						class="save-btn max-lg:min-h-11 max-lg:px-4 max-lg:py-2.5"
						class:saved
						aria-label={saved ? 'Remove from My List' : 'Save to My List'}
						aria-pressed={saved}
						onclick={() => {
							home.fabSaveIndex = visI;
							home.toggleSave(item);
						}}
					>
						<span class="save-btn-icon" aria-hidden="true">{saved ? '★' : '☆'}</span>
						<span class="save-btn-label">{saved ? 'Saved' : 'Save'}</span>
					</button>
				</div>
				<p class="rec-pitch">{item.pitch}</p>
			</div>
			<div class="vibe-pack-grid">
				<section class="vibe-slot">
					<p class="vibe-slot-label">Watch</p>
					{#if showCoverImg(item.watch)}
						<img class="vibe-slot-cover" src={item.watch.cover} alt="" loading="lazy" />
					{/if}
					<h3 class="vibe-slot-title">{item.watch.title}</h3>
					<p class="vibe-slot-pitch">{item.watch.pitch}</p>
					{#if item.watch.providers?.length || item.watch.tmdb_id}
						<WatchProviders
							providers={item.watch.providers}
							region={home.watchRegion}
							watchLink={item.watch.watchLink}
							title={item.watch.title}
							label="Where to watch"
							showRegionPicker
							onRegionChange={home.onWatchRegionChange}
							variant={home.uiTheme === 'minimal' ? 'minimal' : 'desktop'}
							compact
						/>
					{:else if item.watch.watchLink}
						<a
							class="watch-cta"
							href={item.watch.watchLink}
							target="_blank"
							rel="noopener noreferrer">Where to watch</a
						>
					{/if}
				</section>
				<section class="vibe-slot">
					<p class="vibe-slot-label">Listen</p>
					{#if showCoverImg(item.music)}
						<img
							class="vibe-slot-cover vibe-slot-cover-sq"
							src={item.music.cover}
							alt=""
							loading="lazy"
						/>
					{/if}
					<h3 class="vibe-slot-title">{item.music.title}</h3>
					{#if item.music.artist}
						<p class="rec-artist">{item.music.artist}</p>
					{/if}
					<p class="vibe-slot-pitch">{item.music.pitch}</p>
					{#if item.music.preview_url}
						{#key audioPreviewKey(item.music)}
							<audio
								class="media-preview audio-preview"
								controls
								preload="none"
								src={item.music.preview_url}
								data-track-id={item.music.track_id ?? undefined}
							></audio>
						{/key}
					{/if}
					<a
						class="watch-cta"
						href={home.primaryListenUrl(item.music)}
						target="_blank"
						rel="noopener noreferrer">Listen on {platformLabel(home.musicPlatform)}</a
					>
				</section>
				<section class="vibe-slot">
					<p class="vibe-slot-label">{item.snack.mediaType || 'Snack'}</p>
					{#if showCoverImg(item.snack)}
						<img class="vibe-slot-cover vibe-slot-cover-sq" src={item.snack.cover} alt="" loading="lazy" />
					{/if}
					<h3 class="vibe-slot-title">{item.snack.title}</h3>
					<p class="vibe-slot-pitch">{item.snack.pitch}</p>
					{#if item.snack.watchLink}
						<a
							class="watch-cta"
							href={item.snack.watchLink}
							target="_blank"
							rel="noopener noreferrer">Recipe</a
						>
					{/if}
				</section>
			</div>
		</div>
	{:else}
	<div class="rec-grid">
		<div class="cover-wrap aspect-[2/3]" class:cover-square={song}>
			{#if showCoverImg(item)}
				<!-- swapping ugly alt-text boxes with clean skeleton loaders while posters load in -->
				{#if !home.loadedCovers.has(item.cover)}
					<div
						class="cover-skel animate-pulse bg-zinc-200 dark:bg-zinc-800 border-2 border-black aspect-[2/3]"
						class:cover-square={song}
						aria-hidden="true"
					></div>
				{/if}
				<img
					src={item.cover}
					alt=""
					class="cover"
					class:cover-in={home.loadedCovers.has(item.cover)}
					class:cover-square={song}
					loading="lazy"
					decoding="async"
					referrerpolicy="no-referrer"
					onload={() => home.markCoverLoaded(item.cover)}
					onerror={() => home.onCoverError(i)}
					{@attach (node) => {
						const img = node as HTMLImageElement;
						if (img.complete && img.naturalWidth > 0) home.markCoverLoaded(item.cover);
					}}
				/>
			{:else}
				<div
					class="cover-fallback"
					class:cover-square={song}
					style={coverFallbackStyle(item.artist ? `${item.artist} ${item.title}` : item.title)}
					aria-hidden="true"
					title={item.title}
				>
					<span class="cover-fallback-initials">
						{mediaInitials(item.title, item.artist)}
					</span>
				</div>
			{/if}
		</div>

		<div class="rec-copy">
			<CardQuickActions {item} compact />
			<div class="rec-title-row">
				<button
					type="button"
					class="rec-title-promote"
					onclick={() => home.promoteToHero(item)}
				>
					<h2 class="rec-title">{item.title}</h2>
				</button>
				<div class="rec-title-tools">
					{#if item.content_rating && !song}
						<span class="age-badge" title="Content rating">{item.content_rating}</span>
					{/if}
					{#if priceBadge}
						<span class="age-badge price-badge" title="Price range">{priceBadge}</span>
					{/if}
					{#if item.complexity && board}
						<span class="age-badge" title="Complexity">{item.complexity}</span>
					{/if}
					<button
						type="button"
						class="save-btn max-lg:min-h-11 max-lg:px-4 max-lg:py-2.5"
						class:saved
						aria-label={saved ? 'Remove from My List' : 'Save to My List'}
						aria-pressed={saved}
						onclick={() => {
							home.fabSaveIndex = visI;
							home.toggleSave(item);
						}}
					>
						<span class="save-btn-icon" aria-hidden="true">{saved ? '★' : '☆'}</span>
						<span class="save-btn-label">{saved ? 'Saved' : 'Save'}</span>
					</button>
				</div>
			</div>
			{#if (song || book) && item.artist}
				<p class="rec-artist">{item.artist}</p>
			{/if}

			{#if meta && !song}
				<p class="meta-line">{meta}</p>
			{:else if song && item.seasonInfo}
				<p class="meta-line">{item.seasonInfo}</p>
			{/if}

			{#if hasScoreBreakdown(item)}
				<div
					class="score-breakdown"
					aria-label="Ratings"
				>
					{#if item.criticScore != null}
						<span
							class="metascore metascore-{criticBand(item.criticScore)}"
							title="{criticLabel(item)} score"
						>
							<span class="metascore-num">{Math.round(item.criticScore)}</span>
							<span class="metascore-label">{criticLabel(item)}</span>
						</span>
					{/if}
					{#if item.rating != null}
						<span class="userscore" title="Community / user score">
							<span class="userscore-num">★ {formatRating(item.rating)}</span>
							<span class="userscore-label">User</span>
						</span>
					{/if}
				</div>
			{/if}

			{#if genres.length}
				<p class="genre-line">{genres.slice(0, 3).join(' · ')}</p>
			{/if}

			<!-- pitch lives on the hero only — keeps alt cards scannable -->

			{#if song && item.preview_url}
				{#key audioPreviewKey(item)}
					<audio
						class="media-preview audio-preview"
						controls
						preload="none"
						src={item.preview_url}
						data-track-id={item.track_id ?? undefined}
					></audio>
				{/key}
			{:else if !song && !game && !book && !board && !roblox && item.trailer_youtube_key}
				{#if home.playingPreview === previewKey(item)}
					<div class="trailer-wrap">
						<iframe
							class="media-preview trailer-frame"
							src={`https://www.youtube-nocookie.com/embed/${item.trailer_youtube_key}?autoplay=1&rel=0`}
							title="Trailer"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
							allowfullscreen
						></iframe>
						<button
							type="button"
							class="preview-btn preview-close max-lg:min-h-11 max-lg:px-4 max-lg:py-2.5"
							onclick={() => home.toggleTrailer(item)}
						>
							Close video
						</button>
					</div>
				{:else}
					<button
						type="button"
						class="preview-btn max-lg:min-h-11 max-lg:px-4 max-lg:py-2.5"
						onclick={() => home.toggleTrailer(item)}
					>
						{item.mediaType === 'YouTube' ? 'Play video' : 'Play trailer'}
					</button>
				{/if}
			{/if}

			{#if game || board || roblox}
				{@const platforms = item.platforms?.filter(Boolean) ?? []}
				{@const links = gameStoreLinks(item)}
				<div class="where-watch">
					<div class="watch-heading">
						<span class="watch-label"
							>{roblox ? 'On Roblox' : board ? 'Tabletop' : 'Playable on'}</span
						>
					</div>
					{#if platforms.length}
						<p class="game-platform-line">{platforms.join(', ')}</p>
						<div class="game-store-sep" aria-hidden="true"></div>
					{/if}
					<div class="game-cta-row flex flex-wrap gap-2">
						{#each links as link (link.url + link.platform)}
							<a
								class="zflix-cta"
								href={link.url}
								target="_blank"
								rel="noopener noreferrer"
							>
								{storeCtaLabel(link)}
							</a>
						{/each}
						{#if !roblox}
							<!-- enforcing 'buy on amazon' everywhere so we don't catch a TOS violation from vague button text -->
							{@render amazonCta(item)}
						{/if}
					</div>
				</div>
			{:else}
				<div class="where-watch">
					{#if song || book}
						<div class="watch-heading">
							<span class="watch-label">{song ? 'Listen' : 'Read'}</span>
						</div>
						<div class="provider-row provider-row-text">
							{#each item.providers || [] as p, pi (p.name + String(pi))}
								{#if p.url}
									<a
										class="provider-btn provider-text"
										href={p.url}
										target="_blank"
										rel="external noopener noreferrer"
										title={p.name}
										aria-label={p.name}
									>
										<span class="provider-fallback">{p.name}</span>
									</a>
								{:else}
									<span
										class="provider-btn provider-text"
										title={p.name}
										aria-label={p.name}
									>
										<span class="provider-fallback">{p.name}</span>
									</span>
								{/if}
							{/each}
						</div>
					{:else if isWatchRec(item) || item.providers?.length}
						<WatchProviders
							providers={item.providers}
							region={home.watchRegion}
							watchLink={item.watchLink}
							title={item.title}
							showRegionPicker={isWatchRec(item)}
							onRegionChange={home.onWatchRegionChange}
							variant={home.uiTheme === 'minimal' ? 'minimal' : 'desktop'}
							compact
						/>
					{/if}
					{#if book}
						{@render amazonCta(item)}
					{:else if song}
						<a
							class="zflix-cta"
							href={home.primaryListenUrl(item)}
							target="_blank"
							rel="external noopener noreferrer"
						>
							Listen on {platformLabel(home.musicPlatform)}
						</a>
					{/if}
				</div>
			{/if}
		</div>
	</div>
	{/if}
</article>

{#snippet amazonCta(item: Rec)}
	<!-- enabling amazon affiliate button for books and manga -->
	<a
		class="zflix-cta amazon-cta"
		href={getAmazonAffiliateLink(item, home.watchRegion)}
		target="_blank"
		rel="noopener noreferrer"
	>
		<svg
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<circle cx="9" cy="21" r="1" />
			<circle cx="20" cy="21" r="1" />
			<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
		</svg>
		Buy on Amazon
	</a>
{/snippet}

<style>
	:global(.desktop) .vibe-pack {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		width: 100%;
	}

	:global(.desktop) .vibe-pack-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.65rem;
	}

	:global(.desktop) .vibe-slot {
		border: 2px solid var(--line);
		background: var(--soft);
		padding: 0.55rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		min-width: 0;
	}

	:global(.desktop) .vibe-slot-label {
		margin: 0;
		font-size: 0.65rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--accent);
	}

	:global(.desktop) .vibe-slot-cover {
		width: 100%;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		border: 2px solid var(--line);
		background: var(--rule-soft);
	}

	:global(.desktop) .vibe-slot-cover-sq {
		aspect-ratio: 1 / 1;
	}

	:global(.desktop) .vibe-slot-title {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.25;
	}

	:global(.desktop) .vibe-slot-pitch {
		margin: 0;
		font-size: 0.72rem;
		color: var(--muted);
		line-height: 1.35;
	}
	@media (max-width: 900px) {
		:global(.desktop) .vibe-pack-grid {
			grid-template-columns: 1fr;
		}
	}


	:global(.desktop) .rec-title-row {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.35rem;
		margin: 0 0 0.3rem;
		min-width: 0;
	}

	:global(.desktop) .rec-title-row .rec-title {
		margin: 0;
		min-width: 0;
	}

	:global(.desktop) .rec-title-tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	:global(.desktop) .rec-title-row .save-btn {
		margin-left: auto;
		flex-shrink: 0;
	}

	:global(.desktop) .age-badge {
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
		padding: 0.12rem 0.4rem;
		border: 2px solid var(--line);
		background: var(--window);
		color: var(--ink);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		line-height: 1.2;
		text-transform: uppercase;
	}

	:global(.desktop) .media-preview.audio-preview {
		display: block;
		width: 100%;
		max-width: 280px;
		height: 32px;
		margin-top: 0.75rem;
	}

	:global(.desktop) .trailer-wrap {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.4rem;
		width: 100%;
		max-width: 320px;
		margin-top: 0.75rem;
	}

	:global(.desktop) .media-preview.trailer-frame {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border: 2px solid var(--line);
		border-radius: 0;
		background: #000;
	}

	:global(.desktop) .preview-btn {
		appearance: none;
		cursor: pointer;
		margin-top: 0.75rem;
		padding: 0.35rem 0.65rem;
		border: 2px solid var(--line);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	:global(.desktop) .preview-btn:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	:global(.desktop) .preview-btn.preview-close {
		margin-top: 0;
	}

	:global(.desktop) .save-btn {
		appearance: none;
		margin-left: auto;
		border: 2px solid var(--line);
		background: var(--accent);
		color: var(--on-accent);
		cursor: pointer;
		padding: 0.2rem 0.55rem;
		font: inherit;
		font-size: 0.78rem;
		font-weight: 700;
		line-height: 1.2;
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		gap: 0.28rem;
		text-transform: uppercase;
		letter-spacing: 0.02em;
		box-shadow: 3px 3px 0 var(--line);
	}

	:global(.desktop) .save-btn:hover {
		filter: brightness(1.05);
	}

	:global(.desktop) .save-btn.saved {
		background: var(--window);
		color: var(--accent);
		border-color: var(--accent);
	}

	.rec-title-promote {
		appearance: none;
		background: none;
		border: none;
		padding: 0;
		margin: 0;
		text-align: left;
		cursor: pointer;
		color: inherit;
		min-width: 0;
		width: 100%;
	}

	.rec-title-promote .rec-title {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.rec-title-promote:hover .rec-title {
		text-decoration: underline;
	}

	/* alt cards: poster + title + match — no essay */
	:global(.desktop) .rec-card.alt-card .zflix-cta,
	:global(.desktop) .rec-card.alt-card .amazon-cta,
	:global(.desktop) .rec-card.alt-card .preview-btn,
	:global(.desktop) .rec-card.alt-card .trailer-wrap,
	:global(.desktop) .rec-card.alt-card .media-preview,
	:global(.desktop) .rec-card.alt-card .score-breakdown,
	:global(.minimal) .rec-card.alt-card .zflix-cta,
	:global(.minimal) .rec-card.alt-card .amazon-cta,
	:global(.minimal) .rec-card.alt-card .preview-btn,
	:global(.minimal) .rec-card.alt-card .trailer-wrap,
	:global(.minimal) .rec-card.alt-card .media-preview,
	:global(.minimal) .rec-card.alt-card .score-breakdown {
		display: none;
	}

	:global(.desktop) .rec-card {
		padding: 0.75rem;
		border: 2px solid var(--line);
		background: var(--window);
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
	}

	:global(.desktop) .rec-card.vibe-package {
		grid-column: 1 / -1;
	}

	:global(.desktop) .rec-grid {
		display: grid;
		grid-template-columns: 120px minmax(0, 1fr);
		gap: 1.1rem;
		align-items: start;
		min-width: 0;
	}

	:global(.desktop) .rec-copy {
		min-width: 0;
		overflow: hidden;
	}
	@media (min-width: 960px) {
		:global(.desktop) .rec-grid {
			grid-template-columns: 150px 1fr;
			gap: 1.25rem;
		}
	}

	@media (max-width: 560px) {
		:global(.desktop) .rec-grid {
			grid-template-columns: 1fr;
		}
	}


	:global(.desktop) :global(.rec-list) .rec-grid {
		grid-template-columns: 1fr;
		gap: 0.75rem;
	}

	:global(.desktop) :global(.rec-list) .cover-wrap {
		width: 100%;
	}

	:global(.desktop) :global(.rec-list) .rec-title {
		font-size: 1.05rem;
	}

	:global(.desktop) .cover-wrap {
		position: relative;
		border-radius: 0;
		overflow: hidden;
		border: 2px solid var(--line);
		width: 120px;
	}
	@media (min-width: 960px) {
		:global(.desktop) .cover-wrap {
			width: 150px;
		}
	}


	:global(.desktop) .cover {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		opacity: 0;
		transition: opacity 0.35s ease;
	}

	:global(.desktop) .cover.cover-in {
		opacity: 1;
	}

	:global(.desktop) .cover-skel {
		position: absolute;
		inset: 0;
		z-index: 1;
		box-sizing: border-box;
	}

	:global(.desktop) .cover.cover-square,
	:global(.desktop) .cover-fallback.cover-square {
		aspect-ratio: 1 / 1;
	}

	:global(.desktop) .cover-wrap.cover-square {
		width: 110px;
	}
	@media (min-width: 960px) {
		:global(.desktop) .cover-wrap.cover-square {
			width: 130px;
		}
	}


	:global(.desktop) .cover-fallback {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		aspect-ratio: 2 / 3;
		padding: 0.65rem;
		box-sizing: border-box;
		border: 1px solid rgba(255, 255, 255, 0.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
		text-align: center;
	}

	:global(.desktop) .cover-fallback-initials {
		font-family: 'IBM Plex Sans', system-ui, sans-serif;
		font-weight: 700;
		font-size: clamp(1.6rem, 4vw, 2.35rem);
		letter-spacing: -0.04em;
		line-height: 1;
		color: rgba(255, 255, 255, 0.92);
		text-shadow: 0 1px 10px rgba(0, 0, 0, 0.35);
		user-select: none;
	}

	:global(.desktop) .rec-label {
		margin: 0 0 0.25rem;
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--accent);
	}

	:global(.desktop) .rec-title {
		font-weight: 700;
		font-size: clamp(1.25rem, 2.6vw, 1.7rem);
		letter-spacing: -0.03em;
		margin: 0 0 0.45rem;
		line-height: 1.15;
		color: var(--ink);
	}

	:global(.desktop) .rec-artist {
		margin: -0.2rem 0 0.45rem;
		font-size: 0.9rem;
		color: var(--muted);
	}

	:global(.desktop) .meta-line {
		/* cleaning up the metadata spacing so titles and tags don't feel crowded on mobile screens */
		margin: 0.1rem 0 0.35rem;
		font-size: 0.72rem;
		line-height: 1.45;
		letter-spacing: 0.01em;
		color: var(--muted);
		max-width: 100%;
		overflow-wrap: anywhere;
		word-break: break-word;
	}

	:global(.desktop) .score-breakdown {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 0.45rem 0.55rem;
		margin: 0.15rem 0 0.4rem;
	}

	:global(.desktop) .metascore {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.2rem 0.4rem 0.2rem 0.2rem;
		border: 2px solid var(--line);
		background: var(--window);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		line-height: 1;
	}

	:global(.desktop) .metascore-num {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.7rem;
		height: 1.7rem;
		padding: 0 0.2rem;
		border: 2px solid var(--line);
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--on-accent, #fff);
		background: var(--ink);
	}

	:global(.desktop) .metascore-high .metascore-num {
		background: #2f6b3a;
		border-color: #2f6b3a;
	}

	:global(.desktop) .metascore-mid .metascore-num {
		background: #b07a12;
		border-color: #b07a12;
	}

	:global(.desktop) .metascore-low .metascore-num {
		background: #8b2e2e;
		border-color: #8b2e2e;
	}

	:global(.desktop) .metascore-label,
	:global(.desktop) .userscore-label {
		font-size: 0.58rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.desktop) .userscore {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.2rem 0.45rem;
		border: 2px solid var(--line);
		background: var(--soft);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		line-height: 1;
	}

	:global(.desktop) .userscore-num {
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ink);
	}

	:global(.desktop) .genre-line {
		margin: 0 0 0.1rem;
		font-size: 0.7rem;
		line-height: 1.3;
		letter-spacing: 0.01em;
		color: var(--muted);
	}

	:global(.desktop) .rec-pitch {
		margin: 0.65rem 0 0;
		line-height: 1.55;
		color: var(--ink);
		font-size: 0.85rem;
	}

	:global(.desktop) .where-watch {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.65rem;
		margin-top: 1.1rem;
		width: 100%;
		min-width: 0;
	}

	:global(.desktop) .watch-heading {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	:global(.desktop) .watch-label {
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--muted);
	}

	:global(.desktop) .provider-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	:global(.desktop) .provider-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 34px;
		height: 34px;
		padding: 0;
		border-radius: 0;
		border: 2px solid var(--line);
		background: var(--window);
		overflow: hidden;
		text-decoration: none;
	}

	:global(.desktop) a.provider-btn:hover {
		border-color: var(--accent);
	}

	:global(.desktop) .provider-fallback {
		font-size: 0.58rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--ink);
		text-transform: uppercase;
	}

	:global(.desktop) .provider-btn.provider-text {
		width: auto;
		height: auto;
		padding: 0.35rem 0.55rem;
	}

	:global(.desktop) .provider-btn.provider-text .provider-fallback {
		font-size: 0.68rem;
		text-transform: none;
		letter-spacing: 0;
		font-weight: 600;
	}

	:global(.desktop) .zflix-cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.55rem 0.95rem;
		border-radius: 0;
		border: 2px solid var(--line);
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-weight: 700;
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		text-decoration: none;
	}

	:global(.desktop) .zflix-cta:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	:global(.desktop) .amazon-cta {
		gap: 0.4rem;
	}

	:global(.desktop) .game-platform-line {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.45;
		color: var(--muted);
	}

	:global(.desktop) .game-store-sep {
		width: 100%;
		margin: 0.1rem 0;
		border-top: 1px solid var(--line);
	}

	:global(.desktop) .game-cta-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}

	:global(.minimal) .rec-card {
		padding: 0.9rem;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.03);
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
	}

	:global(.minimal) .rec-card.vibe-package {
		grid-column: 1 / -1;
	}

	:global(.minimal) .vibe-pack {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		width: 100%;
	}

	:global(.minimal) .vibe-pack-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.85rem;
	}

	:global(.minimal) .vibe-slot {
		border-bottom: 1px solid var(--line);
		padding-bottom: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		min-width: 0;
	}

	:global(.minimal) .vibe-slot-label {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #c4b5fd;
	}

	:global(.minimal) .vibe-slot-cover {
		width: 100%;
		max-width: 8rem;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		border-radius: 8px;
		background: #222;
	}

	:global(.minimal) .vibe-slot-cover-sq {
		aspect-ratio: 1 / 1;
	}

	:global(.minimal) .vibe-slot-title {
		margin: 0;
		font-size: 0.95rem;
	}

	:global(.minimal) .vibe-slot-pitch {
		margin: 0;
		font-size: 0.8rem;
		color: var(--muted);
		line-height: 1.4;
	}
	@media (max-width: 900px) {
		:global(.minimal) .vibe-pack-grid {
			grid-template-columns: 1fr;
		}
	}


	:global(.minimal) .rec-title-row {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.35rem;
		margin: 0 0 0.35rem;
		min-width: 0;
	}

	:global(.minimal) .rec-title-row .rec-title {
		margin: 0;
		min-width: 0;
	}

	:global(.minimal) .rec-title-tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	:global(.minimal) .rec-title-row .save-btn {
		margin-left: auto;
		flex-shrink: 0;
	}

	:global(.minimal) .age-badge {
		display: inline-flex;
		align-items: center;
		flex-shrink: 0;
		padding: 0.14rem 0.42rem;
		border: 1px solid var(--line);
		border-radius: 4px;
		background: rgba(255, 255, 255, 0.06);
		color: var(--ink);
		font-size: 0.65rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		line-height: 1.2;
		text-transform: uppercase;
	}

	:global(.minimal) .media-preview.audio-preview {
		display: block;
		width: 100%;
		max-width: 280px;
		height: 32px;
		margin-top: 0.85rem;
	}

	:global(.minimal) .trailer-wrap {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.45rem;
		width: 100%;
		max-width: 320px;
		margin-top: 0.85rem;
	}

	:global(.minimal) .media-preview.trailer-frame {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border: 1px solid var(--line);
		border-radius: 8px;
		background: #000;
	}

	:global(.minimal) .preview-btn {
		appearance: none;
		cursor: pointer;
		margin-top: 0.85rem;
		padding: 0.4rem 0.75rem;
		border: 1px solid rgba(255, 255, 255, 0.18);
		border-radius: 8px;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 0.78rem;
		font-weight: 500;
	}

	:global(.minimal) .preview-btn:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	:global(.minimal) .preview-btn.preview-close {
		margin-top: 0;
	}

	:global(.minimal) .save-btn {
		appearance: none;
		margin-left: auto;
		border: 1px solid rgba(160, 140, 240, 0.55);
		background: rgba(160, 140, 240, 0.18);
		color: var(--ink);
		cursor: pointer;
		border-radius: 8px;
		padding: 0.28rem 0.65rem;
		font: inherit;
		font-size: 0.82rem;
		font-weight: 600;
		line-height: 1.2;
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}

	:global(.minimal) .save-btn:hover {
		color: var(--ink);
		border-color: rgba(160, 140, 240, 0.85);
		background: rgba(160, 140, 240, 0.28);
	}

	:global(.minimal) .save-btn.saved {
		color: #c4b5fd;
		border-color: rgba(160, 140, 240, 0.55);
		background: transparent;
	}

	:global(.minimal) .rec-grid {
		display: grid;
		grid-template-columns: 110px minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
		min-width: 0;
	}

	:global(.minimal) .rec-copy {
		min-width: 0;
		overflow: hidden;
	}
	@media (min-width: 900px) {
		:global(.minimal) .rec-grid {
			grid-template-columns: 140px 1fr;
			gap: 1.5rem;
		}
	}

	@media (max-width: 560px) {
		:global(.minimal) .rec-grid {
			grid-template-columns: 1fr;
		}
	}


	:global(.minimal) :global(.rec-list) .rec-grid {
		grid-template-columns: 1fr;
		gap: 0.75rem;
	}

	:global(.minimal) :global(.rec-list) .cover-wrap {
		width: 100%;
	}

	:global(.minimal) :global(.rec-list) .rec-title {
		font-size: 1.1rem;
	}

	:global(.minimal) .cover-wrap {
		position: relative;
		border-radius: 8px;
		overflow: hidden;
		border: 1px solid var(--line);
		width: 110px;
		background: var(--panel);
	}
	@media (min-width: 900px) {
		:global(.minimal) .cover-wrap {
			width: 140px;
		}
	}


	:global(.minimal) .cover {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		opacity: 0;
		transition: opacity 0.35s ease;
	}

	:global(.minimal) .cover.cover-in {
		opacity: 1;
	}

	:global(.minimal) .cover-skel {
		position: absolute;
		inset: 0;
		z-index: 1;
		box-sizing: border-box;
	}

	:global(.minimal) .cover.cover-square,
	:global(.minimal) .cover-fallback.cover-square {
		aspect-ratio: 1 / 1;
	}

	:global(.minimal) .cover-wrap.cover-square {
		width: 100px;
	}
	@media (min-width: 900px) {
		:global(.minimal) .cover-wrap.cover-square {
			width: 120px;
		}
	}


	:global(.minimal) .cover-fallback {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		aspect-ratio: 2 / 3;
		padding: 0.65rem;
		box-sizing: border-box;
		border: 1px solid rgba(255, 255, 255, 0.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
		text-align: center;
	}

	:global(.minimal) .cover-fallback-initials {
		font-family: 'IBM Plex Sans', system-ui, sans-serif;
		font-weight: 700;
		font-size: clamp(1.5rem, 3.5vw, 2.1rem);
		letter-spacing: -0.04em;
		line-height: 1;
		color: rgba(255, 255, 255, 0.92);
		text-shadow: 0 1px 10px rgba(0, 0, 0, 0.4);
		user-select: none;
	}

	:global(.minimal) .rec-label {
		margin: 0 0 0.3rem;
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--accent);
	}

	:global(.minimal) .rec-title {
		font-weight: 700;
		font-size: clamp(1.35rem, 2.8vw, 1.85rem);
		letter-spacing: -0.03em;
		margin: 0 0 0.5rem;
		line-height: 1.15;
		color: var(--ink);
	}

	:global(.minimal) .rec-artist {
		margin: -0.25rem 0 0.5rem;
		font-size: 0.95rem;
		color: var(--muted);
	}

	:global(.minimal) .meta-line {
		margin: 0.1rem 0 0.35rem;
		font-size: 0.78rem;
		line-height: 1.45;
		letter-spacing: 0.01em;
		color: var(--muted);
		max-width: 100%;
		overflow-wrap: anywhere;
		word-break: break-word;
	}

	:global(.minimal) .score-breakdown {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 0.45rem 0.55rem;
		margin: 0.2rem 0 0.45rem;
	}

	:global(.minimal) .metascore {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.22rem 0.45rem 0.22rem 0.22rem;
		border: 1px solid var(--line);
		border-radius: 6px;
		background: rgba(255, 255, 255, 0.04);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		line-height: 1;
	}

	:global(.minimal) .metascore-num {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.75rem;
		height: 1.75rem;
		padding: 0 0.2rem;
		border-radius: 4px;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: #fff;
		background: #3a3a42;
	}

	:global(.minimal) .metascore-high .metascore-num {
		background: #3d8b52;
	}

	:global(.minimal) .metascore-mid .metascore-num {
		background: #c4921a;
	}

	:global(.minimal) .metascore-low .metascore-num {
		background: #b04444;
	}

	:global(.minimal) .metascore-label,
	:global(.minimal) .userscore-label {
		font-size: 0.6rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.minimal) .userscore {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.22rem 0.5rem;
		border: 1px solid var(--line);
		border-radius: 6px;
		background: rgba(255, 255, 255, 0.04);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		line-height: 1;
	}

	:global(.minimal) .userscore-num {
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ink);
	}

	:global(.minimal) .genre-line {
		margin: 0 0 0.1rem;
		font-size: 0.72rem;
		line-height: 1.3;
		letter-spacing: 0.01em;
		color: var(--muted);
	}

	:global(.minimal) .rec-pitch {
		margin: 0.75rem 0 0;
		line-height: 1.6;
		color: var(--ink);
		font-size: 0.95rem;
	}

	:global(.minimal) .where-watch {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.7rem;
		margin-top: 1.35rem;
		width: 100%;
		min-width: 0;
	}

	:global(.minimal) .watch-heading {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	:global(.minimal) .watch-label {
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--muted);
	}

	:global(.minimal) .provider-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	:global(.minimal) .provider-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 34px;
		height: 34px;
		padding: 0;
		border-radius: 6px;
		border: 1px solid rgba(255, 255, 255, 0.18);
		background: var(--panel);
		overflow: hidden;
		text-decoration: none;
	}

	:global(.minimal) a.provider-btn:hover {
		border-color: var(--accent);
	}

	:global(.minimal) .provider-fallback {
		font-size: 0.58rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--ink);
		text-transform: uppercase;
	}

	:global(.minimal) .provider-btn.provider-text {
		width: auto;
		height: auto;
		padding: 0.4rem 0.65rem;
	}

	:global(.minimal) .provider-btn.provider-text .provider-fallback {
		font-size: 0.72rem;
		text-transform: none;
		letter-spacing: 0;
		font-weight: 500;
	}

	:global(.minimal) .zflix-cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.55rem 0.95rem;
		border: 1px solid rgba(255, 255, 255, 0.18);
		border-radius: 8px;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-weight: 600;
		font-size: 0.85rem;
		letter-spacing: 0.01em;
		text-decoration: none;
	}

	:global(.minimal) .zflix-cta:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	:global(.minimal) .amazon-cta {
		gap: 0.4rem;
	}

	:global(.minimal) .game-platform-line {
		margin: 0;
		font-size: 0.8rem;
		line-height: 1.45;
		color: var(--muted);
	}

	:global(.minimal) .game-store-sep {
		width: 100%;
		margin: 0.15rem 0;
		border-top: 1px solid rgba(255, 255, 255, 0.18);
	}

	:global(.minimal) .game-cta-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.85rem;
	}
	@media (max-width: 1023px) {
		/* bumping up the provider icon sizes so users don't fat-finger the wrong streaming service on their phone */
		:global(.desktop) .provider-btn:not(.provider-text),
		:global(.minimal) .provider-btn:not(.provider-text) {
			width: 2.75rem;
			height: 2.75rem;
			border-radius: 0.5rem;
		}

		:global(.desktop) .provider-row,
		:global(.minimal) .provider-row {
			gap: 0.5rem;
		}

		/* adding generous touch padding to all buttons so they meet mobile ergonomics standards */
		:global(.desktop) .save-btn,
		:global(.minimal) .save-btn,
		:global(.desktop) .preview-btn,
		:global(.minimal) .preview-btn,
		:global(.desktop) .zflix-cta,
		:global(.minimal) .zflix-cta,
		.watch-cta {
			min-height: 44px;
			padding: 0.625rem 1rem;
			box-sizing: border-box;
		}

		:global(.desktop) .provider-btn.provider-text,
		:global(.minimal) .provider-btn.provider-text {
			min-height: 44px;
			padding: 0.625rem 1rem;
		}

		:global(.desktop) .rec-title-row,
		:global(.minimal) .rec-title-row {
			align-items: center;
		}
	}
</style>
