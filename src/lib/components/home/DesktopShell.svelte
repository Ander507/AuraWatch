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

<main
	class="desktop mobile-shell-{home.mobilePane} w-full max-w-full overflow-x-hidden max-lg:pb-[80px]"
	class:desk-dark={home.deskMode === 'dark'}
>
	<!-- updating the top nav so the buttons don't crush each other on phones -->
	<header class="menubar flex flex-wrap">
		<div class="menubar-left">
			<span class="menu-brand">AuraWatch <span class="app-version">v{SITE.version}</span></span>
		</div>
		<div class="menubar-right flex flex-wrap">
			<HomeViewTabs />
			<ThemeSwitcher />
			<AuthControls />
			<time class="menu-clock" datetime={home.clockLabel || undefined}>{home.clockLabel || '—'}</time>
		</div>
	</header>

	<!-- making sure the main container actually uses flex-col on small screens so it stacks properly -->
	<div class="workspace flex w-full max-w-full flex-col gap-4 lg:flex-row">
		<!-- stripping out hardcoded pixel widths that were breaking the mobile view and causing the black void -->
		<section class="window form-window w-full min-w-0 lg:w-1/2" aria-label="Recommend">
			<div class="titlebar">
				<div class="traffic" aria-hidden="true">
					<span class="dot red"></span>
					<span class="dot yellow"></span>
					<span class="dot green"></span>
				</div>
				<span class="titlebar-text">~/AuraWatch — Recommend</span>
				<span class="titlebar-tag">LIVE</span>
			</div>
			<div class="window-body form-body">
				<p class="path-line">~/aurawatch/discover</p>
				<h1 class="brand">AuraWatch</h1>
				<p class="subhead">can’t find what to watch?</p>
				<p class="lede">
					Pick a format and genres. We’ll hand you a movie, show, anime, song, or game that
					fits — so you stop scrolling and start watching or playing.
				</p>

				<VibeForm />
			</div>
		</section>

		<section
			class="window result-window w-full min-w-0 lg:w-1/2"
			id="result-window"
			aria-live="polite"
			aria-label="Match result"
		>
			<div class="titlebar">
				<div class="traffic" aria-hidden="true">
					<span class="dot red"></span>
					<span class="dot yellow"></span>
					<span class="dot green"></span>
				</div>
				<span class="titlebar-text">{home.viewMode === 'list' ? 'Vibe Playlists' : 'Match'}</span>
				<span class="titlebar-tag">{home.viewMode === 'list' ? 'LIST' : 'PICK'}</span>
			</div>
			<div class="window-body result-body">
				<ResultsPanel />
			</div>
		</section>
	</div>

	<footer class="taskbar hidden lg:flex">
		<span class="start-btn">AuraWatch</span>
		<span class="taskbar-tag">can’t find what to watch?</span>
	</footer>
</main>

<style>
	@media (max-width: 1023px) {
		:global(.mobile-shell-match) .form-window,
		:global(.mobile-shell-list) .form-window,
		:global(.mobile-shell-vibe) .result-window {
			display: none !important;
		}

		.desktop .titlebar,
		.desktop .taskbar,
		.desktop .menu-clock {
			display: none;
		}
	}


	/* ── Desktop shell ── */
	.desktop {
		--desk: #7b8a9d;
		--window: #ffffff;
		--bar: #1a1a1a;
		--menu: #f2f2f2;
		--accent: #ff4c00;
		--ink: #111111;
		--muted: #666666;
		--line: #111111;
		--hover: #f5f5f5;
		--soft: #f7f7f7;
		--chrome: #e8eaed;
		--rule-soft: #dddddd;
		--on-accent: #ffffff;
		--invert: #111111;
		--panel: #ffffff;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		width: 100%;
		max-width: 100%;
		overflow-x: hidden;
		background: var(--desk);
		color: var(--ink);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
	}

	.desktop.desk-dark {
		--desk: #0b0d11;
		--window: #080a0e;
		--bar: #050608;
		--menu: #0e1015;
		--accent: #ff4c00;
		--ink: #e8eaed;
		--muted: #8b929e;
		--line: #2a2f38;
		--hover: #141820;
		--soft: #0c0f14;
		--chrome: #12151a;
		--rule-soft: #22262e;
		--on-accent: #ffffff;
		--invert: #e8eaed;
		--panel: #080a0e;
	}

	/* updating the top nav so the buttons don't crush each other on phones */
	.desktop .menubar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.55rem 1rem;
		flex-wrap: wrap;
		flex-shrink: 0;
		height: auto;
		min-height: 28px;
		width: 100%;
		max-width: 100%;
		min-width: 0;
		padding: 0.2rem 0.75rem;
		background: var(--menu);
		border-bottom: 2px solid var(--line);
		font-size: 0.78rem;
		box-sizing: border-box;
	}

	.desktop .menubar-left {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		min-width: 0;
	}

	.desktop .menubar-right {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		flex-wrap: wrap;
		min-width: 0;
		max-width: 100%;
	}

	.desktop .menu-brand {
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}

	.desktop .app-version {
		font-weight: 600;
		font-size: 0.72em;
		letter-spacing: 0.04em;
		color: var(--muted);
		margin-left: 0.35rem;
	}

	.desktop .menu-clock {
		flex-shrink: 0;
		font-variant-numeric: tabular-nums;
		color: var(--ink);
		white-space: nowrap;
	}

	/* making sure the main container actually uses flex-col on small screens so it stacks properly */
	.desktop .workspace {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		width: 100%;
		max-width: min(1100px, 100%);
		min-width: 0;
		overflow-x: hidden;
		margin: 0 auto;
		padding: 1rem 0.85rem 1.25rem;
		box-sizing: border-box;
	}
	@media (min-width: 1024px) {
		.desktop .workspace {
			flex-direction: row;
			align-items: stretch;
			gap: 1.15rem;
			padding: 1.35rem 1.25rem 1.5rem;
		}
	}


	.desktop .window {
		display: flex;
		flex-direction: column;
		background: var(--window);
		border: 2px solid var(--line);
		border-radius: 0;
		min-width: 0;
		width: 100%;
		flex: 1;
	}

	/* stripping out hardcoded pixel widths that were breaking the mobile view and causing the black void */
	.desktop .form-window,
	.desktop .result-window {
		width: 100%;
		max-width: 100%;
		min-width: 0;
	}
	@media (min-width: 1024px) {
		.desktop .form-window,
		.desktop .result-window {
			flex: 1 1 50%;
			width: 50%;
		}
	}


	.desktop .titlebar {
		display: none;
		align-items: center;
		gap: 0.55rem;
		flex-shrink: 0;
		height: 28px;
		padding: 0 0.55rem;
		background: var(--bar);
		color: #f5f5f5;
		font-size: 0.72rem;
	}
	@media (min-width: 1024px) {
		.desktop .titlebar {
			display: flex;
		}
	}


	.desktop .traffic {
		display: flex;
		align-items: center;
		gap: 0.28rem;
		flex-shrink: 0;
	}

	.desktop .dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		border: 1px solid rgba(0, 0, 0, 0.35);
	}

	.desktop .dot.red {
		background: #ff5f57;
	}

	.desktop .dot.yellow {
		background: #febc2e;
	}

	.desktop .dot.green {
		background: #28c840;
	}

	.desktop .titlebar-text {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 500;
	}

	.desktop .titlebar-tag {
		flex-shrink: 0;
		padding: 0.1rem 0.35rem;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		line-height: 1.2;
	}

	.desktop .window-body {
		flex: 1;
		padding: 1.1rem 1.15rem 1.25rem;
		background: var(--window);
		box-sizing: border-box;
		min-width: 0;
		overflow-x: clip;
	}

	.desktop .form-body {
		background-image: repeating-linear-gradient(
			90deg,
			transparent,
			transparent 11px,
			rgba(0, 0, 0, 0.035) 11px,
			rgba(0, 0, 0, 0.035) 12px
		);
	}

	.desktop .path-line {
		margin: 0 0 0.55rem;
		font-size: 0.78rem;
		color: var(--muted);
	}

	.desktop .brand {
		margin: 0 0 0.35rem;
		font-size: clamp(2.4rem, 8vw, 3.6rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 0.95;
		color: var(--ink);
		animation: brand-in 0.45s ease-out both;
	}

	.desktop .subhead {
		margin: 0 0 0.55rem;
		font-size: 0.95rem;
		font-weight: 600;
		color: var(--accent);
	}

	.desktop .lede {
		margin: 0 0 1.35rem;
		font-size: 0.8rem;
		line-height: 1.5;
		color: var(--muted);
		max-width: 28rem;
	}

	.desktop .result-body {
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		min-height: 14rem;
		max-height: min(70vh, 42rem);
		overflow-y: auto;
		scrollbar-width: thin;
	}
	@media (min-width: 960px) {
		.desktop .result-window {
			max-height: calc(100dvh - 28px - 36px - 2.5rem);
			min-height: 0;
		}

		.desktop .result-body {
			min-height: 0;
			max-height: none;
			flex: 1;
			overflow-y: auto;
		}
	}


	.desktop .taskbar {
		display: none;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-shrink: 0;
		height: 36px;
		padding: 0 0.65rem;
		background: var(--bar);
		border-top: 2px solid var(--line);
		color: var(--muted);
		font-size: 0.75rem;
	}
	@media (min-width: 1024px) {
		.desktop .taskbar {
			display: flex;
		}
	}


	.desktop .start-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.28rem 0.7rem;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
		border: 2px solid #c43a00;
		border-radius: 0;
		white-space: nowrap;
	}

	.desktop .taskbar-tag {
		color: #999;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	@media (max-width: 1023px) {
		.desktop .result-body {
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
		.desktop .brand {
			animation: none;
		}
	}
</style>
