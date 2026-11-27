<script lang="ts">
	import HomeViewTabs from './HomeViewTabs.svelte';
	import ThemeSwitcher from '$lib/components/ThemeSwitcher.svelte';
	import AuthControls from './AuthControls.svelte';
	import VibeForm from './VibeForm.svelte';
	import ResultsPanel from './ResultsPanel.svelte';
	import { SITE } from '$lib/seo';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

<main class="minimal mobile-shell-{home.mobilePane} w-full max-w-full overflow-x-hidden max-lg:pb-[80px]" class:min-light={home.deskMode === 'light'}>
	<!-- updating the top nav so the buttons don't crush each other on phones -->
	<header class="min-top flex flex-wrap">
		<h1 class="min-brand">AuraWatch <span class="app-version">v{SITE.version}</span></h1>
		<div class="header-controls flex flex-wrap">
			<HomeViewTabs />
			<ThemeSwitcher />
			<AuthControls />
		</div>
	</header>

	<p class="min-headline">
		Can’t find what to watch? Get one movie, show, anime, song, or game that fits your vibe.
	</p>

	<!-- making sure the main container actually uses flex-col on small screens so it stacks properly -->
	<div class="min-workspace flex w-full max-w-full flex-col gap-4 lg:flex-row">
		<!-- stripping out hardcoded pixel widths that were breaking the mobile view and causing the black void -->
		<section class="min-form w-full min-w-0 lg:w-1/2" aria-label="Recommend">
			<VibeForm />
		</section>
		<section
			class="min-result w-full min-w-0 lg:w-1/2"
			id="result-window"
			aria-live="polite"
			aria-label="Match result"
		>
			<ResultsPanel />
		</section>
	</div>
</main>

<style>
	.header-controls {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		flex-wrap: wrap;
		justify-content: flex-end;
	}
	@media (max-width: 1023px) {
		:global(.mobile-shell-match) .min-form,
		:global(.mobile-shell-list) .min-form,
		:global(.mobile-shell-vibe) .min-result {
			display: none !important;
		}

		:global(.mobile-shell-match) .min-headline,
		:global(.mobile-shell-list) .min-headline {
			display: none;
		}
	}


	/* ── Minimal shell (dark charcoal) ── */
	.minimal {
		--bg: #0e0e12;
		--ink: #f3f4f6;
		--muted: #9ca3af;
		--line: rgba(255, 255, 255, 0.1);
		--accent: #8b7cf7;
		--panel: #16161c;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		width: 100%;
		max-width: 100%;
		overflow-x: hidden;
		background: var(--bg);
		color: var(--ink);
		font-family: 'IBM Plex Sans', system-ui, sans-serif;
		box-sizing: border-box;
		padding: 1.5rem 1.25rem 3rem;
	}
	@media (min-width: 900px) {
		.minimal {
			padding: 2.25rem 2.5rem 4rem;
		}
	}


	.minimal.min-light {
		--bg: #f3f4f6;
		--ink: #111111;
		--muted: #5c5c66;
		--line: rgba(17, 17, 17, 0.12);
		--accent: #6d5ce7;
		--panel: #ffffff;
	}

	.minimal .min-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		margin-bottom: 0.35rem;
	}

	.minimal .min-brand {
		margin: 0;
		font-size: clamp(2.6rem, 7vw, 4rem);
		font-weight: 700;
		letter-spacing: -0.045em;
		line-height: 0.95;
		color: var(--ink);
		animation: brand-in 0.45s ease-out both;
	}

	.minimal .app-version {
		font-weight: 600;
		font-size: 0.35em;
		letter-spacing: 0.06em;
		color: var(--muted);
		vertical-align: middle;
		margin-left: 0.35rem;
	}

	.minimal .min-headline {
		margin: 0 0 2rem;
		font-size: 1.05rem;
		font-weight: 400;
		color: var(--muted);
		letter-spacing: -0.01em;
		max-width: 36rem;
	}

	/* making sure the main container actually uses flex-col on small screens so it stacks properly */
	.minimal .min-workspace {
		display: flex;
		flex-direction: column;
		gap: 2.5rem;
		width: 100%;
		max-width: min(1040px, 100%);
		min-width: 0;
		overflow-x: hidden;
		margin: 0 auto;
		flex: 1;
	}

	.minimal .min-form,
	.minimal .min-result {
		width: 100%;
		min-width: 0;
	}

	.minimal .min-result {
		overflow-y: auto;
		max-height: min(70vh, 42rem);
		scrollbar-width: thin;
		scrollbar-color: var(--muted) transparent;
	}
	@media (min-width: 1024px) {
		.minimal .min-workspace {
			flex-direction: row;
			align-items: stretch;
			gap: 0;
		}

		.minimal .min-form {
			flex: 1 1 50%;
			width: 50%;
			padding-right: 2rem;
			border-right: 1px solid var(--line);
		}

		.minimal .min-result {
			flex: 1 1 50%;
			width: 50%;
			padding-left: 2rem;
			display: flex;
			flex-direction: column;
			justify-content: flex-start;
			min-height: 0;
			max-height: calc(100dvh - 8rem);
			overflow-y: auto;
			scrollbar-width: thin;
			scrollbar-color: var(--muted) transparent;
		}
	}

	@media (max-width: 1023px) {
		.minimal .min-result {
			padding-bottom: 5.5rem;
		}
	}


	@keyframes brand-in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.minimal .min-brand {
			animation: none;
		}
	}
</style>
