<script lang="ts">
	import { resolve } from '$app/paths';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

<nav
	class="app-bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-gray-800 bg-black/90 backdrop-blur-md lg:hidden"
	aria-label="App"
>
	<button
		type="button"
		class="app-nav-btn"
		class:active={home.mobilePane === 'vibe'}
		aria-current={home.mobilePane === 'vibe' ? 'page' : undefined}
		onclick={() => home.setMobilePane('vibe')}
	>
		<svg class="app-nav-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path
				d="M4 7h16M7 12h10M9 17h6"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
			/>
		</svg>
		Vibe
	</button>
	<a
		class="app-nav-btn"
		href={resolve('/room')}
		data-sveltekit-preload-data="hover"
	>
		<svg class="app-nav-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<circle cx="8" cy="9" r="2.4" stroke="currentColor" stroke-width="1.8" />
			<circle cx="16" cy="9" r="2.4" stroke="currentColor" stroke-width="1.8" />
			<path
				d="M4.5 17.2c.5-2.2 2.1-3.4 3.5-3.4s3 1.2 3.5 3.4M12.5 17.2c.5-2.2 2.1-3.4 3.5-3.4s3 1.2 3.5 3.4"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
			/>
		</svg>
		Room
	</a>
	<button
		type="button"
		class="app-nav-btn"
		class:active={home.mobilePane === 'match'}
		aria-current={home.mobilePane === 'match' ? 'page' : undefined}
		onclick={() => home.setMobilePane('match')}
	>
		<svg class="app-nav-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8" />
			<path d="M16 16l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
		</svg>
		Match
	</button>
	<button
		type="button"
		class="app-nav-btn"
		class:active={home.mobilePane === 'list'}
		aria-current={home.mobilePane === 'list' ? 'page' : undefined}
		onclick={() => home.openMyLists()}
	>
		<svg class="app-nav-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path
				d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
			/>
		</svg>
		My Lists
	</button>
</nav>

<style>
	/* moving tabs to a bottom nav bar because making users reach to the top of their phone is terrible ux */
	.app-bottom-nav {
		display: flex;
		align-items: stretch;
		justify-content: space-around;
		padding: 0.35rem 0.5rem calc(0.35rem + env(safe-area-inset-bottom));
	}

	.app-nav-btn {
		appearance: none;
		border: none;
		background: transparent;
		color: #9ca3af;
		cursor: pointer;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		padding: 0.45rem 0.25rem;
		font: inherit;
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		min-height: 3.15rem;
	}

	.app-nav-btn.active {
		color: #fff;
	}

	a.app-nav-btn {
		text-decoration: none;
		color: #9ca3af;
	}

	:is(a, button).app-nav-btn.active {
		color: #fff;
	}

	.app-nav-icon {
		width: 1.35rem;
		height: 1.35rem;
	}
	@media (min-width: 1024px) {
		.app-bottom-nav {
			display: none;
		}
	}
</style>
