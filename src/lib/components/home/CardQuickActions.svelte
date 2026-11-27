<script lang="ts">
	import type { Rec } from '$lib/home/types';
	import { matchTone } from '$lib/matchScore';
	import { isOnLocalList, recLocalId } from '$lib/localWatch';
	import { NOT_THIS_STEERS } from '$lib/notThis';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();

	let { item, compact }: { item: Rec; compact?: boolean } = $props();
	let pct = $derived(home.itemMatchPercent(item));
	let tone = $derived(matchTone(pct));
	let bookmarked = $derived(isOnLocalList(home.watchlist, recLocalId(item)));
	let why = $derived(home.itemWhyChips(item));
</script>

<div class="card-quick-actions">
	<span class="match-pct match-{tone}">{pct}% Match</span>
	<button
		type="button"
		class="card-icon-btn"
		class:on={bookmarked}
		aria-label={bookmarked ? 'Remove from Watchlist' : 'Add to Watchlist'}
		aria-pressed={bookmarked}
		onclick={() => home.toggleWatchlistItem(item)}
	>
		<svg viewBox="0 0 24 24" width="15" height="15" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2" aria-hidden="true">
			<path d="M6 4h12v16l-6-4-6 4V4z" />
		</svg>
	</button>
	<button
		type="button"
		class="card-icon-btn"
		aria-label="Seen It — hide this pick"
		onclick={() => home.markSeen(item)}
	>
		<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
			<path d="M5 12.5l4.2 4.2L19 7" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>
</div>
{#if !compact}
	{#if why.length || home.itemOnApps(item)}
		<div class="why-chips">
			{#if home.itemOnApps(item)}
				<span class="why-chip why-chip-apps">On your apps</span>
			{/if}
			{#each why as chip (chip)}
				<span class="why-chip">{chip}</span>
			{/each}
		</div>
	{/if}
	<div class="not-this-row">
		<span class="not-this-label">Not this</span>
		{#each NOT_THIS_STEERS as steer (steer.id)}
			<button
				type="button"
				class="era-chip not-this-btn"
				disabled={home.isLoading}
				onclick={() => void home.notThis(item, steer.id)}
			>
				{steer.label}
			</button>
		{/each}
	</div>
{/if}

<style>
	:global(.desktop) .era-chip {
		appearance: none;
		border: 1.5px solid var(--line);
		background: var(--panel);
		color: var(--ink);
		cursor: pointer;
		padding: 0.28rem 0.55rem;
		font: inherit;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	:global(.desktop) .why-chips,
	:global(.desktop) .not-this-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem;
		margin: 0 0 0.45rem;
	}

	:global(.desktop) :global(.rec-card) .not-this-row {
		display: none;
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

	:global(.desktop) .card-quick-actions {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		margin: 0 0 0.2rem;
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

	:global(.desktop) .card-icon-btn {
		appearance: none;
		width: 2rem;
		height: 2rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1.5px solid var(--line);
		background: var(--panel);
		color: var(--ink);
		cursor: pointer;
		flex-shrink: 0;
		padding: 0;
	}

	:global(.desktop) .card-icon-btn:hover {
		border-color: var(--accent);
	}

	:global(.desktop) .card-icon-btn.on {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--accent);
	}

	:global(.minimal) .era-chip {
		appearance: none;
		border: 1px solid rgba(160, 140, 240, 0.4);
		background: rgba(255, 255, 255, 0.04);
		color: var(--ink);
		cursor: pointer;
		border-radius: 999px;
		padding: 0.3rem 0.7rem;
		font: inherit;
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	:global(.minimal) .why-chips,
	:global(.minimal) .not-this-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
		margin: 0 0 0.5rem;
	}

	:global(.minimal) :global(.rec-card) .not-this-row {
		display: none;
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

	:global(.minimal) .card-quick-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin: 0 0 0.22rem;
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

	:global(.minimal) .card-icon-btn {
		appearance: none;
		width: 2.15rem;
		height: 2.15rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1px solid rgba(160, 140, 240, 0.45);
		background: rgba(255, 255, 255, 0.04);
		color: var(--ink);
		cursor: pointer;
		border-radius: 8px;
		flex-shrink: 0;
		padding: 0;
	}

	:global(.minimal) .card-icon-btn.on {
		background: rgba(160, 140, 240, 0.28);
		border-color: rgba(160, 140, 240, 0.85);
		color: #c4b5fd;
	}
</style>
