<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import AppBottomNav from '$lib/components/AppBottomNav.svelte';
	import ThemeSwitcher from '$lib/components/ThemeSwitcher.svelte';
	import { SITE } from '$lib/seo';
	import { ui, hydrateUiTheme } from '$lib/uiTheme.svelte';
	import '$lib/styles/app-chrome.css';

	let { label, children }: { label: string; children: Snippet } = $props();

	let uiTheme = $derived(ui.theme);
	let deskMode = $derived(ui.deskMode);

	// plain root-relative paths on purpose: crawlers get the same absolute links the sitemap uses
	const homeHref = '/';
	const exploreHref = '/explore';
	const roomHref = '/room';

	onMount(() => {
		hydrateUiTheme();
	});
</script>

{#snippet nav()}
	<nav class="lp-nav" aria-label="Site">
		<a href={exploreHref}>Explore</a>
		<a href={roomHref}>Group room</a>
	</nav>
	<ThemeSwitcher />
{/snippet}

<!-- same shells as /lists so both themes and light/dark come along for free -->
<div class="share-app w-full max-w-full overflow-x-hidden">
	{#if uiTheme === 'minimal'}
		<main class="minimal w-full max-w-full overflow-x-hidden max-lg:pb-[80px]" class:min-light={deskMode === 'light'}>
			<header class="min-top flex flex-wrap">
				<a class="lp-brand" href={homeHref}>{SITE.name}</a>
				<div class="header-controls flex flex-wrap">
					{@render nav()}
				</div>
			</header>
			<div class="lp-frame lp-frame-min">
				{@render children()}
			</div>
		</main>
	{:else}
		<main
			class="desktop w-full max-w-full overflow-x-hidden max-lg:pb-[80px]"
			class:desk-dark={deskMode === 'dark'}
		>
			<header class="menubar flex flex-wrap">
				<div class="menubar-left">
					<a class="menu-brand lp-brand" href={homeHref}>{SITE.name}</a>
				</div>
				<div class="menubar-right flex flex-wrap">
					{@render nav()}
				</div>
			</header>
			<div class="lp-frame">
				<section class="window lp-window" aria-label={label}>
					<div class="titlebar">
						<div class="traffic" aria-hidden="true">
							<span class="dot red"></span>
							<span class="dot yellow"></span>
							<span class="dot green"></span>
						</div>
						<span class="titlebar-text">~/AuraWatch — {label}</span>
						<span class="titlebar-tag">PICKS</span>
					</div>
					<div class="window-body lp-window-body">
						{@render children()}
					</div>
				</section>
			</div>
		</main>
	{/if}
	<AppBottomNav />
</div>

<style>
	.lp-brand {
		text-decoration: none;
		color: inherit;
		font-weight: 700;
		letter-spacing: -0.02em;
	}

	.lp-nav {
		display: inline-flex;
		align-items: center;
		gap: 0.9rem;
		font-size: 0.8rem;
	}

	.lp-nav a {
		color: var(--ink);
		text-decoration: none;
		padding: 0.35rem 0;
		min-height: 1.85rem;
		display: inline-flex;
		align-items: center;
	}

	.lp-nav a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.lp-nav a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.lp-frame {
		flex: 1;
		width: 100%;
		max-width: min(60rem, 100%);
		margin: 0 auto;
		padding: 1rem 0.85rem 1.5rem;
		box-sizing: border-box;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.lp-frame-min {
		padding: 1.25rem 0 1.5rem;
	}

	.lp-window {
		flex: 1;
	}

	@media (min-width: 1024px) {
		.lp-frame {
			padding: 1.35rem 1.25rem 1.5rem;
		}
		.lp-frame-min {
			padding: 1.75rem 0 1.5rem;
		}
	}

	.lp-window-body {
		padding: 1.25rem 1.15rem 1.75rem;
	}

	@media (min-width: 640px) {
		.lp-window-body {
			padding: 1.75rem 2rem 2.25rem;
		}
	}
</style>
