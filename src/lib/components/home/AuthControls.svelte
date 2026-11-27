<script lang="ts">
	import { signOutEverywhere } from '$lib/discordSignIn';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

<div class="auth-controls">
	{#if home.session?.user}
		{#if home.session.user.image}
			<img class="auth-avatar" src={home.session.user.image} alt="" width="28" height="28" />
		{/if}
		<span class="auth-name">{home.session.user.name || 'You'}</span>
		<button type="button" class="auth-btn" onclick={() => signOutEverywhere()}>Sign out</button>
	{:else}
		<button type="button" class="auth-btn" onclick={() => home.openLoginPrompt()}>Sign in</button>
	{/if}
</div>

<style>
	.auth-controls {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}

	.auth-avatar {
		width: 28px;
		height: 28px;
		border-radius: 999px;
		object-fit: cover;
	}

	.auth-name {
		font-size: 0.75rem;
		color: #9ca3af;
		max-width: 7rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.auth-btn {
		border: 1px solid #333;
		background: #16161c;
		color: #f3f4f6;
		border-radius: 8px;
		padding: 0.35rem 0.65rem;
		font: inherit;
		font-size: 0.75rem;
		cursor: pointer;
	}

	.auth-btn:hover {
		border-color: #ff4c00;
	}

	:global(.desktop) .auth-btn {
		border: 2px solid #111;
		background: #fff;
		color: #111;
		border-radius: 0;
		text-decoration: none;
	}

	:global(.desktop) .auth-name {
		color: #666;
	}
</style>
