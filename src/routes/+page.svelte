<script lang="ts">
	import MinimalShell from '$lib/components/home/MinimalShell.svelte';
	import DesktopShell from '$lib/components/home/DesktopShell.svelte';
	import HomeBottomNav from '$lib/components/home/HomeBottomNav.svelte';
	import ListsDrawer from '$lib/components/ListsDrawer.svelte';
	import ShareToast from '$lib/components/home/ShareToast.svelte';
	import LoginPrompt from '$lib/components/LoginPrompt.svelte';
	import SavePickerModal from '$lib/components/home/SavePickerModal.svelte';
	import SaveFab from '$lib/components/home/SaveFab.svelte';
	import SeoFaq from '$lib/components/home/SeoFaq.svelte';
	import { createHomeState, setHome } from '$lib/home/homeState.svelte';

	// one state blob for the whole home page, handed down to the pieces via context
	const home = setHome(createHomeState());
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#if home.uiTheme === 'minimal'}
	<MinimalShell />
{:else}
	<DesktopShell />
{/if}

<HomeBottomNav />

<ListsDrawer
	open={home.listsDrawer}
	variant={home.uiTheme}
	deskDark={home.deskMode === 'dark'}
	watchlist={home.watchlist}
	ignoredList={home.ignoredList}
	onClose={() => (home.listsDrawer = false)}
	onRemoveWatch={home.removeWatchlistItem}
	onRestore={home.restoreIgnored}
/>

<ShareToast />

<LoginPrompt
	bind:open={home.showLoginPrompt}
	afterLoginKey={home.authIntent === 'lists' ? 'lists' : ''}
	onSuccess={home.afterLoginSuccess}
/>

<SavePickerModal />

<SaveFab />

<SeoFaq />

<style>
	:global(html),
	:global(body) {
		margin: 0;
		min-height: 100%;
		width: 100%;
		max-width: 100%;
		overflow-x: hidden;
		background: #0e0e12;
		color: #f3f4f6;
	}
</style>
