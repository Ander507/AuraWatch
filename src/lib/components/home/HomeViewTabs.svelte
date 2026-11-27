<script lang="ts">
	import { resolve } from '$app/paths';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

<div class="view-tabs hidden lg:inline-flex" role="group" aria-label="App views">
	<a class="view-tab-btn room-nav-link" href={resolve('/room')}>Group Room</a>
	<button
		type="button"
		class="view-tab-btn"
		class:active={home.viewMode === 'match' && !home.listsDrawer}
		aria-pressed={home.viewMode === 'match' && !home.listsDrawer}
		onclick={() => {
			home.viewMode = 'match';
			home.mobilePane = 'match';
		}}
	>
		Match
	</button>
	<button
		type="button"
		class="view-tab-btn"
		class:active={home.listsDrawer}
		aria-pressed={home.listsDrawer}
		onclick={() => (home.listsDrawer = true)}
	>
		Watchlist ({home.watchlist.length})
	</button>
	<button
		type="button"
		class="view-tab-btn"
		class:active={home.viewMode === 'list'}
		aria-pressed={home.viewMode === 'list'}
		onclick={() => home.openMyLists()}
	>
		My lists ({home.totalSavedCount || home.auraList.length})
	</button>
</div>

<style>
	/* fixing top nav bar button spacing and border collision */
	.view-tabs {
		display: none;
		align-items: center;
		gap: 0;
		border-radius: 8px;
		overflow: hidden;
		flex-shrink: 0;
		border: 1px solid rgba(255, 255, 255, 0.14);
		background: rgba(255, 255, 255, 0.04);
	}
	@media (min-width: 1024px) {
		.view-tabs {
			display: inline-flex;
		}
	}


	.view-tab-btn {
		appearance: none;
		border: none;
		border-right: 1px solid rgba(255, 255, 255, 0.14);
		cursor: pointer;
		padding: 0.4rem 0.65rem;
		font: inherit;
		font-size: 0.78rem;
		font-weight: 500;
		letter-spacing: 0.01em;
		color: #9ca3af;
		background: transparent;
		white-space: nowrap;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		text-decoration: none;
		line-height: 1.2;
		min-height: 1.85rem;
	}

	.view-tab-btn:last-child {
		border-right: none;
	}

	.view-tab-btn:hover:not(.active) {
		color: #f3f4f6;
		background: rgba(255, 255, 255, 0.06);
	}

	.view-tab-btn.active {
		color: #0e0e12;
		background: #f3f4f6;
		font-weight: 600;
	}

	.view-tab-btn:focus-visible {
		outline: 2px solid #8b7cf7;
		outline-offset: -2px;
		z-index: 1;
	}

	:global(.desktop) .view-tabs {
		border: 2px solid var(--line);
		border-radius: 0;
		background: var(--window);
	}

	:global(.desktop) .view-tab-btn {
		padding: 0.15rem 0.55rem;
		font-size: 0.72rem;
		color: var(--muted);
		min-height: 1.55rem;
	}

	:global(.desktop) .view-tab-btn {
		border-right: 2px solid var(--line);
	}

	:global(.desktop) .view-tab-btn:last-child {
		border-right: none;
	}

	:global(.desktop) .view-tab-btn:hover:not(.active) {
		color: var(--ink);
		background: var(--hover);
	}

	:global(.desktop) .view-tab-btn.active {
		color: var(--window);
		background: var(--invert);
		font-weight: 700;
	}

	:global(.desktop) .view-tab-btn:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	:global(.minimal.min-light) .view-tabs {
		border-color: rgba(17, 17, 17, 0.14);
		background: rgba(17, 17, 17, 0.04);
	}

	:global(.minimal.min-light) .view-tab-btn {
		color: #5c5c66;
	}

	:global(.minimal.min-light) .view-tab-btn:hover:not(.active) {
		color: #111111;
		background: rgba(17, 17, 17, 0.06);
	}

	:global(.minimal.min-light) .view-tab-btn.active {
		color: #f3f4f6;
		background: #111111;
		font-weight: 600;
	}
</style>
