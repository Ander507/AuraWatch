<script lang="ts">
	import { fade } from 'svelte/transition';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

{#if home.shareToast}
	<!-- dropping a retro terminal toast notification so users actually know when their link was copied -->
	<div class="share-toast" role="status" aria-live="polite" transition:fade={{ duration: 160 }}>
		{home.shareToast}
	</div>
{/if}

<style>
	.share-toast {
		position: fixed;
		right: 1.25rem;
		bottom: 1.25rem;
		left: auto;
		z-index: 80;
		padding: 0.65rem 0.95rem 0.65rem 0.85rem;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.01em;
		line-height: 1.35;
		color: #111;
		background: #fff;
		border: 2px solid #111;
		border-left: 6px solid #ff4c00;
		box-shadow: 4px 4px 0 #111;
		pointer-events: none;
		max-width: min(22rem, calc(100vw - 2rem));
	}
	@media (max-width: 1023px) {
		.share-toast {
			left: 50%;
			right: auto;
			transform: translateX(-50%);
			bottom: calc(80px + env(safe-area-inset-bottom, 0px) + 0.75rem);
		}
	}


	:global(html[data-ui='minimal']) .share-toast {
		color: #f2f2f5;
		background: #111118;
		border-color: #111;
		border-left-color: #ff4c00;
		box-shadow: 4px 4px 0 #000;
	}
</style>
