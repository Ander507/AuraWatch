<script lang="ts">
	import WatchProviders from '$lib/components/WatchProviders.svelte';
	import type { Rec } from '$lib/home/types';
	import { matchTone } from '$lib/matchScore';
	import { fade } from 'svelte/transition';
	import {
		showCoverImg,
		heroWatchLabel,
		isWatchRec,
		isSongRec,
		isGameRec,
		isBookRec,
		isBoardRec,
		isRobloxRec
	} from '$lib/home/recs';
	import { coverFallbackStyle, mediaInitials } from '$lib/mediaInitials';
	import { NOT_THIS_STEERS } from '$lib/notThis';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();

	let { item: h }: { item: Rec } = $props();
	let hPct = $derived(home.itemMatchPercent(h));
	let hTone = $derived(matchTone(hPct));
	let hUrl = $derived(home.heroWatchUrl(h));
	let hOnApps = $derived(home.itemOnApps(h));
</script>

<section class="hero-pick" transition:fade={{ duration: 200 }}>
	<div class="hero-poster">
		{#if showCoverImg(h)}
			<img src={h.cover} alt="" loading="eager" />
		{:else}
			<div class="hero-poster-fallback" style={coverFallbackStyle(h.title)} aria-hidden="true">
				<span>{mediaInitials(h.title, h.artist)}</span>
			</div>
		{/if}
	</div>
	<div class="hero-body">
		<p class="hero-eyebrow">Tonight’s pick</p>
		<h2 class="hero-title">{h.title}</h2>
		{#if h.pitch}<p class="hero-pitch">{h.pitch}</p>{/if}
		<div class="hero-chips">
			<span class="match-pct match-{hTone}">{hPct}% Match</span>
			{#if hOnApps}<span class="why-chip why-chip-apps">On your apps</span>{/if}
			{#each home.itemWhyChips(h).slice(0, 2) as chip (chip)}
				<span class="why-chip">{chip}</span>
			{/each}
		</div>
		<div class="hero-actions">
			{#if hUrl}
				<a class="hero-cta" href={hUrl} target="_blank" rel="noopener noreferrer">
					{heroWatchLabel(h)}
				</a>
			{/if}
			<button type="button" class="hero-decide" onclick={() => home.decideForMe()}>
				Decide for me
			</button>
		</div>
		{#if isWatchRec(h) || (h.providers?.length && !isSongRec(h) && !isGameRec(h) && !isBookRec(h) && !isBoardRec(h) && !isRobloxRec(h))}
			<WatchProviders
				providers={h.providers}
				region={home.watchRegion}
				watchLink={h.watchLink}
				title={h.title}
				showRegionPicker
				onRegionChange={home.onWatchRegionChange}
				variant={home.uiTheme === 'minimal' ? 'minimal' : 'desktop'}
			/>
		{/if}
		<div class="hero-notthis">
			<span class="not-this-label">Not this:</span>
			{#each NOT_THIS_STEERS as steer (steer.id)}
				<button
					type="button"
					class="not-this-btn"
					onclick={() => void home.notThis(h, steer.id)}
				>{steer.label}</button>
			{/each}
		</div>
	</div>
</section>

<style>
	/* hero pick — follows theme (dark card in dark mode, light in light) */
	:global(.desktop) .hero-pick,
	:global(.minimal) .hero-pick {
		display: grid;
		grid-template-columns: 160px minmax(0, 1fr);
		gap: 1.25rem;
		max-width: 80rem;
		margin: 0 auto 1rem;
		padding: 1rem 1.25rem;
		border: 1.5px solid var(--line);
		border-radius: 18px;
		background: var(--chrome, var(--panel, var(--window, #fff)));
		color: var(--ink);
		box-shadow: 0 8px 30px -18px rgba(0, 0, 0, 0.45);
		align-items: start;
	}
	@media (min-width: 640px) {
		:global(.desktop) .hero-pick,
		:global(.minimal) .hero-pick {
			grid-template-columns: 200px minmax(0, 1fr);
			gap: 1.75rem;
		}
	}


	.hero-title {
		font-size: 1.5rem;
		font-weight: 800;
		line-height: 1.15;
		margin: 0 0 0.4rem;
		color: var(--ink);
	}

	.hero-pitch {
		font-size: 0.95rem;
		line-height: 1.45;
		margin: 0 0 0.6rem;
		color: var(--muted);
	}

	.hero-decide {
		display: inline-flex;
		align-items: center;
		min-height: 48px;
		padding: 0 1.25rem;
		border-radius: 999px;
		font-weight: 700;
		font-size: 0.95rem;
		background: transparent;
		color: var(--ink);
		border: 1.5px solid var(--line);
		cursor: pointer;
	}

	.hero-decide:hover {
		background: var(--hover);
	}

	.hero-eyebrow {
		font-size: 0.7rem;
		font-weight: 800;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--accent, #ff4c00);
		margin: 0 0 0.25rem;
	}

	.hero-notthis .not-this-label,
	.hero-notthis .not-this-btn {
		color: var(--muted);
	}

	.hero-notthis .not-this-btn:hover {
		color: var(--ink);
	}

	.hero-poster img {
		width: 100%;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		border-radius: 12px;
		display: block;
	}

	.hero-poster-fallback {
		width: 100%;
		aspect-ratio: 2 / 3;
		border-radius: 12px;
		display: grid;
		place-items: center;
		font-size: 2rem;
		font-weight: 800;
		color: #fff;
		background: linear-gradient(135deg, #4338ca, #7c3aed);
	}

	.hero-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin: 0 0 0.7rem;
	}

	.hero-chips .why-chip {
		border-color: var(--line);
		color: var(--ink);
	}

	.hero-actions {
		display: flex;
		gap: 0.6rem;
		flex-wrap: wrap;
		margin: 0 0 0.6rem;
	}

	.hero-cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 48px;
		padding: 0 1.5rem;
		border-radius: 999px;
		font-weight: 800;
		font-size: 1rem;
		background: var(--accent, #ff4c00);
		color: #fff;
		text-decoration: none;
		border: none;
		cursor: pointer;
	}

	.hero-cta:hover { filter: brightness(1.08); }

	.hero-notthis {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-wrap: wrap;
	}

	.hero-notthis .not-this-btn {
		appearance: none;
		background: none;
		border: none;
		padding: 0;
		margin: 0;
		font: inherit;
		font-size: 0.72rem;
		font-weight: 600;
		cursor: pointer;
		text-decoration: none;
	}

	.hero-notthis .not-this-btn:hover {
		text-decoration: underline;
	}

	:global(.desktop) .why-chip {
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		padding: 0.15rem 0.4rem;
		border: 1px solid color-mix(in srgb, var(--line) 55%, transparent);
		color: var(--ink);
	}

	:global(.desktop) .why-chip-apps {
		border-color: color-mix(in srgb, var(--accent, #22c55e) 55%, transparent);
		color: var(--accent, #22c55e);
		background: color-mix(in srgb, var(--accent, #22c55e) 12%, transparent);
	}

	:global(.desktop) .not-this-btn {
		border-color: color-mix(in srgb, var(--line) 50%, transparent);
	}

	:global(.desktop) .not-this-label {
		font-size: 0.62rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.desktop) .match-pct {
		margin-right: auto;
		font-size: 0.72rem;
		font-weight: 800;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	:global(.desktop) .match-pct.match-high {
		color: #16a34a;
	}

	:global(.desktop) .match-pct.match-mid {
		color: #ca8a04;
	}

	:global(.desktop) .match-pct.match-low {
		color: var(--muted);
	}

	:global(.desktop.desk-dark) .match-pct.match-high {
		color: #4ade80;
	}

	:global(.desktop.desk-dark) .match-pct.match-mid {
		color: #fbbf24;
	}

	:global(.minimal) .why-chip {
		font-size: 0.65rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		padding: 0.18rem 0.45rem;
		border-radius: 999px;
		border: 1px solid rgba(160, 140, 240, 0.28);
		color: #c4b5fd;
	}

	:global(.minimal) .why-chip-apps {
		border-color: rgba(52, 211, 153, 0.45);
		color: #34d399;
		background: rgba(52, 211, 153, 0.12);
	}

	:global(.minimal) .not-this-btn {
		border-color: rgba(160, 140, 240, 0.28);
	}

	:global(.minimal) .not-this-label {
		font-size: 0.65rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.minimal) .match-pct {
		margin-right: auto;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	:global(.minimal) .match-pct.match-high {
		color: #4ade80;
	}

	:global(.minimal) .match-pct.match-mid {
		color: #fbbf24;
	}

	:global(.minimal) .match-pct.match-low {
		color: var(--muted);
	}
</style>
