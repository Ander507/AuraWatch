<script lang="ts">
	import SavedLists from './SavedLists.svelte';
	import DesktopLoading from '$lib/components/DesktopLoading.svelte';
	import HeroPick from './HeroPick.svelte';
	import ResultCard from './ResultCard.svelte';
	import { fade, fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { skyHeadline } from '$lib/tonightSky';
	import { RESULT_ERA_OPTIONS } from '$lib/resultEra';
	import { recLocalId } from '$lib/localWatch';
	import { BOARD_GAMES_SOON_COPY } from '$lib/boardGamesGate';
	import { ROBLOX_SOON_COPY } from '$lib/robloxGate';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

{#if home.viewMode === 'list'}
	<SavedLists />
{:else if home.isLoading && !home.results.length}
	<div class="loading-block" transition:fade={{ duration: 250 }}>
		<DesktopLoading
			hint={home.uiTheme === 'minimal' ? 'Waking match engine…' : 'waking match engine…'}
			variant={home.uiTheme}
		/>
	</div>
	<div class="rec-list" aria-hidden="true">
		{#each [0, 1, 2] as i (i)}
			<div class="rec-card rec-skeleton">
				<div class="rec-grid">
					<div class="skel-cover"></div>
					<div class="skel-copy">
						<div class="skel-line skel-line-sm"></div>
						<div class="skel-line skel-line-lg"></div>
						<div class="skel-line skel-line-md"></div>
						<div class="skel-line"></div>
					</div>
				</div>
			</div>
		{/each}
	</div>
{:else if home.results.length}
	{#if home.isLoading}
		<div class="loading-block loading-refresh" transition:fade={{ duration: 200 }}>
			<DesktopLoading
				hint={home.uiTheme === 'minimal' ? 'Refreshing picks…' : 'refreshing picks…'}
				variant={home.uiTheme}
			/>
		</div>
	{/if}
	<div
		class="rec-results"
		class:rec-list-dimmed={home.isLoading}
		in:fly={{ y: home.uiTheme === 'desktop' ? 0 : 10, duration: home.uiTheme === 'desktop' ? 0 : 320, easing: quintOut }}
		out:fade={{ duration: 140 }}
	>
		{#if home.tonightSky?.source === 'weather'}
			<p class="tonight-hud">{skyHeadline(home.tonightSky)}</p>
		{/if}
		<div class="rec-list-toolbar">
			<p class="rec-list-header">{home.visibleResults.length} of {home.results.length} picks</p>
			<div class="rec-list-actions">
				<button
					type="button"
					class="share-vibe-btn"
					onclick={() => (home.listsDrawer = true)}
					disabled={home.isLoading}
				>
					Watchlist ({home.watchlist.length})
				</button>
				{#if home.session?.user && home.letterboxdExportable}
					<button
						type="button"
						class="share-vibe-btn"
						onclick={() => void home.copyLetterboxdList()}
						disabled={home.isLoading}
					>
						Letterboxd
					</button>
				{/if}
				<button
					type="button"
					class="share-vibe-btn"
					onclick={() => void home.copyVibeLink()}
					disabled={home.isLoading}
				>
					Copy link
				</button>
			</div>
		</div>
		<div class="era-filter" role="group" aria-label="Filter by era">
			{#each RESULT_ERA_OPTIONS as opt (opt.id)}
				<button
					type="button"
					class="era-chip"
					class:active={home.resultEra === opt.id}
					aria-pressed={home.resultEra === opt.id}
					onclick={() => (home.resultEra = opt.id)}
				>
					{opt.label}
				</button>
			{/each}
		</div>
		{#if home.visibleResults.length}
		<!-- one pick AuraWatch is committing to — the rest are "or these" -->
		{#if home.heroItem}
			<HeroPick item={home.heroItem} />
		{/if}
		{#if home.alternates.length}
			<p class="alternates-label">or these</p>
		{/if}
		<!-- converting cards into a clean multi-column responsive grid with decade filters -->
		{#if home.alternates.length}
		<div
			class="rec-list grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4"
		>
		{#each home.alternates as item, visI (recLocalId(item))}
			<ResultCard {item} {visI} />
		{/each}
		</div>
		{/if}
		{:else}
			<p class="empty-state era-empty">
				{#if home.selectedRuntime}
					Nothing on the pile fits that clock — try Any length.
				{:else if home.resultEra !== 'all'}
					Nothing in this era on the current pile — try All Time, or restore a dismissed title.
				{:else}
					These are all hidden. Open Watchlist → Hidden to restore a title.
				{/if}
			</p>
		{/if}
	</div>
{:else if home.boardGamesSoon}
	<!-- placeholder state for board games until the token goes live -->
	<article class="board-soon-card" transition:fade={{ duration: 220 }}>
		<p class="board-soon-eyebrow">{BOARD_GAMES_SOON_COPY.eyebrow}</p>
		<h2 class="board-soon-title">{BOARD_GAMES_SOON_COPY.title}</h2>
		<p class="board-soon-body">{BOARD_GAMES_SOON_COPY.body}</p>
	</article>
{:else if home.robloxSoon}
	<article class="board-soon-card" transition:fade={{ duration: 220 }}>
		<p class="board-soon-eyebrow">{ROBLOX_SOON_COPY.eyebrow}</p>
		<h2 class="board-soon-title">{ROBLOX_SOON_COPY.title}</h2>
		<p class="board-soon-body">{ROBLOX_SOON_COPY.body}</p>
	</article>
{:else if home.vibeMissed}
	<!-- adding a clean zero-result fallback state so the UI never breaks when a query comes back empty -->
	<article class="vibe-miss-card" transition:fade={{ duration: 220 }}>
		<p class="vibe-miss-code">[ERROR]: No vibes match this exact query.</p>
		<div class="vibe-miss-actions">
			<button type="button" class="vibe-miss-btn primary" onclick={() => void home.surpriseMe()}>
				[SURPRISE ME]
			</button>
			<button type="button" class="vibe-miss-btn" onclick={home.resetVibeFilters}>
				[RESET FILTERS]
			</button>
		</div>
	</article>
{:else}
	<p class="empty-state" transition:fade={{ duration: 220 }}>
		{home.uiTheme === 'minimal' ? 'Nothing queued yet' : 'Your match appears here'}
	</p>
{/if}

<style>
	:global(.desktop) .rec-results {
		display: flex;
		flex-direction: column;
		width: 100%;
		gap: 0.55rem;
	}

	:global(.desktop) .rec-list {
		display: grid;
		width: 100%;
		max-width: 80rem;
		margin-inline: auto;
	}
	@media (min-width: 1024px) {
		:global(.desktop) .rec-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}


	.alternates-label {
		max-width: 80rem;
		margin: 0.5rem auto 0.25rem;
		padding: 0 1.25rem;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-soft, #888);
	}

	:global(.desktop) .rec-list-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin: 0 0 0.35rem;
	}

	:global(.desktop) .era-filter {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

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

	:global(.desktop) .era-chip.active {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--accent);
	}

	:global(.desktop) .tonight-hud {
		margin: 0 0 0.35rem;
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.desktop) .rec-list-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-shrink: 0;
	}

	:global(.desktop) .rec-list-header {
		margin: 0;
		font-size: 0.65rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--muted);
	}

	:global(.desktop) .share-vibe-btn {
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
		padding: 0.28rem 0.55rem;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink);
		background: var(--panel);
		border: 1.5px solid var(--line);
		cursor: pointer;
	}

	:global(.desktop) .share-vibe-btn:hover:not(:disabled) {
		border-color: var(--accent);
		color: var(--accent);
		background: var(--hover);
	}

	:global(.desktop) .share-vibe-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	:global(.desktop) .rec-card {
		padding: 0.75rem;
		border: 2px solid var(--line);
		background: var(--window);
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
	}

	:global(.desktop) .empty-state {
		margin: 0;
		font-size: 0.9rem;
		color: var(--muted);
		text-align: left;
	}

	:global(.desktop) .board-soon-card {
		margin: 0;
		padding: 1rem 0;
		border-top: 2px solid var(--line);
		border-bottom: 2px solid var(--line);
	}

	:global(.desktop) .board-soon-eyebrow {
		margin: 0 0 0.35rem;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.desktop) .board-soon-title {
		margin: 0 0 0.45rem;
		font-size: 1.15rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		color: var(--ink);
	}

	:global(.desktop) .board-soon-body {
		margin: 0;
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--muted);
		max-width: 36rem;
	}

	:global(.desktop) .vibe-miss-card {
		margin: 0;
		padding: 1rem 1rem 1.1rem;
		border: 2px solid var(--line);
		border-left: 6px solid var(--accent);
		background: var(--window);
		box-shadow: 4px 4px 0 var(--line);
	}

	:global(.desktop) .vibe-miss-code {
		margin: 0 0 0.9rem;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.82rem;
		font-weight: 700;
		line-height: 1.4;
		color: var(--ink);
	}

	:global(.desktop) .vibe-miss-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	:global(.desktop) .vibe-miss-btn {
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.03em;
		padding: 0.55rem 0.8rem;
		min-height: 44px;
		border: 2px solid var(--line);
		background: var(--window);
		color: var(--ink);
		cursor: pointer;
	}

	:global(.desktop) .vibe-miss-btn.primary {
		background: var(--accent);
		color: var(--on-accent);
	}

	:global(.desktop) .vibe-miss-btn:hover {
		translate: 1px 1px;
		box-shadow: 2px 2px 0 var(--line);
	}

	:global(.desktop) .loading-block {
		width: 100%;
		display: flex;
		justify-content: flex-start;
	}

	:global(.desktop) .loading-refresh {
		margin-bottom: 0.65rem;
		padding-bottom: 0.55rem;
		border-bottom: 2px solid var(--line);
	}

	:global(.desktop) .rec-list-dimmed {
		opacity: 0.55;
		pointer-events: none;
	}

	:global(.desktop) .rec-skeleton {
		pointer-events: none;
	}

	:global(.desktop) .skel-cover {
		width: 120px;
		aspect-ratio: 2 / 3;
		border: 2px solid var(--line);
		background: var(--chrome);
		animation: skel-pulse 1.2s ease-in-out infinite;
	}
	@media (min-width: 960px) {
		:global(.desktop) .skel-cover {
			width: 150px;
		}
	}


	:global(.desktop) .skel-copy {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		padding-top: 0.15rem;
	}

	:global(.desktop) .skel-line {
		height: 0.7rem;
		width: 88%;
		background: var(--chrome);
		animation: skel-pulse 1.2s ease-in-out infinite;
	}

	:global(.desktop) .skel-line-sm {
		width: 28%;
		height: 0.55rem;
	}

	:global(.desktop) .skel-line-lg {
		width: 62%;
		height: 1.05rem;
	}

	:global(.desktop) .skel-line-md {
		width: 44%;
	}

	:global(.desktop) .rec-grid {
		display: grid;
		grid-template-columns: 120px minmax(0, 1fr);
		gap: 1.1rem;
		align-items: start;
		min-width: 0;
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


	:global(.desktop) .rec-list .rec-grid {
		grid-template-columns: 1fr;
		gap: 0.75rem;
	}

	:global(.minimal) .rec-results {
		display: flex;
		flex-direction: column;
		width: 100%;
		gap: 0.6rem;
	}

	:global(.minimal) .rec-list {
		display: grid;
		width: 100%;
		max-width: 80rem;
		margin-inline: auto;
	}
	@media (min-width: 1024px) {
		:global(.minimal) .rec-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}


	:global(.minimal) .rec-list-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin: 0 0 0.4rem;
	}

	:global(.minimal) .era-filter {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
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

	:global(.minimal) .era-chip.active {
		background: rgba(160, 140, 240, 0.28);
		border-color: rgba(160, 140, 240, 0.85);
		color: #c4b5fd;
	}

	:global(.minimal) .tonight-hud {
		margin: 0 0 0.4rem;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.minimal) .rec-list-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-shrink: 0;
	}

	:global(.minimal) .rec-list-header {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--muted);
	}

	:global(.minimal) .share-vibe-btn {
		flex-shrink: 0;
		padding: 0.3rem 0.6rem;
		font-size: 0.65rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text, #eee);
		background: transparent;
		border: 1px solid var(--line);
		cursor: pointer;
	}

	:global(.minimal) .share-vibe-btn:hover:not(:disabled) {
		border-color: var(--accent, #e85d04);
		color: var(--accent, #e85d04);
	}

	:global(.minimal) .share-vibe-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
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

	:global(.minimal) .empty-state {
		margin: 0;
		font-size: 0.95rem;
		color: var(--muted);
		text-align: left;
	}

	:global(.minimal) .board-soon-card {
		margin: 0;
		padding: 1rem 0.15rem;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}

	:global(.minimal) .board-soon-eyebrow {
		margin: 0 0 0.35rem;
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	:global(.minimal) .board-soon-title {
		margin: 0 0 0.45rem;
		font-size: 1.1rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ink);
	}

	:global(.minimal) .board-soon-body {
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.45;
		color: var(--muted);
		max-width: 36rem;
	}

	:global(.minimal) .vibe-miss-card {
		margin: 0;
		padding: 1rem 1rem 1.1rem;
		border: 2px solid #111;
		border-left: 6px solid #ff4c00;
		background: #16161c;
		box-shadow: 4px 4px 0 #000;
	}

	:global(.minimal) .vibe-miss-code {
		margin: 0 0 0.9rem;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.82rem;
		font-weight: 700;
		line-height: 1.4;
		color: #f2f2f5;
	}

	:global(.minimal) .vibe-miss-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	:global(.minimal) .vibe-miss-btn {
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.03em;
		padding: 0.55rem 0.8rem;
		min-height: 44px;
		border: 2px solid #111;
		background: #0e0e12;
		color: #f2f2f5;
		cursor: pointer;
	}

	:global(.minimal) .vibe-miss-btn.primary {
		background: #ff4c00;
		color: #fff;
		border-color: #111;
	}

	:global(.minimal) .vibe-miss-btn:hover {
		border-color: #ff4c00;
	}

	:global(.minimal) .loading-block {
		width: 100%;
		display: flex;
		justify-content: flex-start;
	}

	:global(.minimal) .loading-refresh {
		margin-bottom: 0.75rem;
		padding-bottom: 0.65rem;
		border-bottom: 1px solid var(--line);
	}

	:global(.minimal) .rec-list-dimmed {
		opacity: 0.5;
		pointer-events: none;
	}

	:global(.minimal) .rec-skeleton {
		pointer-events: none;
	}

	:global(.minimal) .skel-cover {
		width: 110px;
		aspect-ratio: 2 / 3;
		border-radius: 8px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.08);
		animation: skel-pulse 1.2s ease-in-out infinite;
	}
	@media (min-width: 900px) {
		:global(.minimal) .skel-cover {
			width: 140px;
		}
	}


	:global(.minimal) .skel-copy {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding-top: 0.2rem;
	}

	:global(.minimal) .skel-line {
		height: 0.75rem;
		width: 88%;
		border-radius: 4px;
		background: rgba(255, 255, 255, 0.08);
		animation: skel-pulse 1.2s ease-in-out infinite;
	}

	:global(.minimal) .skel-line-sm {
		width: 26%;
		height: 0.55rem;
	}

	:global(.minimal) .skel-line-lg {
		width: 58%;
		height: 1.1rem;
	}

	:global(.minimal) .skel-line-md {
		width: 42%;
	}

	:global(.minimal) .rec-grid {
		display: grid;
		grid-template-columns: 110px minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
		min-width: 0;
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


	:global(.minimal) .rec-list .rec-grid {
		grid-template-columns: 1fr;
		gap: 0.75rem;
	}
	@media (max-width: 1023px) {
		/* adding generous touch padding to all buttons so they meet mobile ergonomics standards */
		:global(.desktop) .share-vibe-btn,
		:global(.minimal) .share-vibe-btn,
		:global(.desktop) .vibe-miss-btn,
		:global(.minimal) .vibe-miss-btn {
			min-height: 44px;
			padding: 0.625rem 1rem;
			box-sizing: border-box;
		}
	}


	@keyframes skel-pulse {
		0%,
		100% {
			opacity: 0.55;
		}
		50% {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.desktop) .skel-cover,
		:global(.desktop) .skel-line,
		:global(.minimal) .skel-cover,
		:global(.minimal) .skel-line {
			animation: none;
			opacity: 0.7;
		}
	}
</style>
