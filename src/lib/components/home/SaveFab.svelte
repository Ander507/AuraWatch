<script lang="ts">
	import { fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

{#if home.viewMode === 'match' && home.results.length && !home.isLoading && home.fabItem && !home.heroItem}
	<!-- sticky save button - users couldn't find the old one -->
	<button
		type="button"
		class={[
			'save-fab max-lg:min-h-12 max-lg:px-5 max-lg:py-3',
			home.mobilePane !== 'match' && 'save-fab-mobile-hide'
		]}
		class:saved={home.fabIsSaved}
		class:minimal-fab={home.uiTheme === 'minimal'}
		aria-label={home.fabIsSaved ? `Remove ${home.fabItem.title} from My List` : `Save ${home.fabItem.title} to My List`}
		aria-pressed={home.fabIsSaved}
		onclick={home.toggleFabSave}
		transition:fly={{ y: 24, duration: 220, easing: quintOut }}
	>
		<span class="save-fab-icon" aria-hidden="true">{home.fabIsSaved ? '★' : '☆'}</span>
		<span class="save-fab-copy">
			<span class="save-fab-label">{home.fabIsSaved ? 'Saved' : 'Save to List'}</span>
			<span class="save-fab-title">{home.fabItem.title}</span>
		</span>
	</button>
{/if}

<style>
	/* sticky save fab — hard to miss on purpose */
	.save-fab {
		position: fixed;
		right: 1rem;
		bottom: 3.25rem; /* sit above the desktop taskbar */
		z-index: 70;
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		max-width: min(20rem, calc(100vw - 2rem));
		padding: 0.7rem 1rem;
		border: 2px solid #1a1a1a;
		background: #ff4c00;
		color: #fff;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.01em;
		cursor: pointer;
		box-shadow: 4px 4px 0 #1a1a1a;
		text-align: left;
	}

	.save-fab:hover {
		filter: brightness(1.06);
	}

	.save-fab.saved {
		background: #fff;
		color: #ff4c00;
	}

	.save-fab-icon {
		font-size: 1.35rem;
		line-height: 1;
		flex-shrink: 0;
	}

	.save-fab-copy {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		min-width: 0;
	}

	.save-fab-label {
		text-transform: uppercase;
		line-height: 1.1;
	}

	.save-fab-title {
		font-weight: 500;
		font-size: 0.68rem;
		opacity: 0.9;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 14rem;
	}

	.save-fab.minimal-fab {
		bottom: 1.15rem;
		border: 1px solid rgba(160, 140, 240, 0.65);
		background: #7c6cf0;
		color: #fff;
		border-radius: 999px;
		box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
		font-family: 'IBM Plex Sans', system-ui, sans-serif;
	}

	.save-fab.minimal-fab.saved {
		background: #16161c;
		color: #c4b5fd;
	}
	@media (max-width: 640px) {
		.save-fab {
			left: 1rem;
			right: 1rem;
			max-width: none;
			justify-content: center;
		}

		.save-fab-title {
			max-width: 60vw;
		}
	}

	@media (max-width: 1023px) {
		/* adding bottom offset so action buttons float cleanly above the mobile nav bar */
		.save-fab,
		.save-fab.minimal-fab {
			bottom: calc(80px + 1.25rem + env(safe-area-inset-bottom, 0px));
			min-height: 48px;
			padding: 0.85rem 1.15rem;
			font-size: 0.9rem;
			font-weight: 800;
			letter-spacing: 0.02em;
		}

		.save-fab-label {
			font-size: 0.82rem;
			letter-spacing: 0.06em;
		}

		.save-fab-title {
			font-size: 0.75rem;
		}

		.save-fab.save-fab-mobile-hide {
			display: none;
		}
	}
</style>
