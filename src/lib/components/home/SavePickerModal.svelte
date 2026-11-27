<script lang="ts">
	import { portalToBody } from '$lib/home/util';
	import { fade } from 'svelte/transition';
	import type { CloudPlaylistClient } from '$lib/home/types';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

{#if home.savePickerItem}
	<!-- centering the save to playlist modal dead-center on the screen so it matches the sign-in modal -->
	<div
		{@attach portalToBody}
		class="auth-modal-backdrop login-prompt-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
		class:minimal-backdrop={home.uiTheme === 'minimal'}
		role="presentation"
		onclick={() => {
			if (!home.saveBusy) home.savePickerItem = null;
		}}
		onkeydown={(e) => {
			if (e.key === 'Escape' && !home.saveBusy) home.savePickerItem = null;
		}}
		transition:fade={{ duration: 160 }}
	>
		<div
			class="term-modal playlist-picker mx-auto my-auto h-fit min-h-0 w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl"
			class:modal-desktop={home.uiTheme === 'desktop'}
			class:modal-desk-dark={home.uiTheme === 'desktop' && home.deskMode === 'dark'}
			class:modal-minimal={home.uiTheme === 'minimal'}
			role="dialog"
			aria-modal="true"
			aria-labelledby="playlist-picker-title"
			tabindex="0"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => {
				e.stopPropagation();
				if (e.key === 'Escape' && !home.saveBusy) home.savePickerItem = null;
			}}
		>
			{#if home.uiTheme === 'desktop'}
				<div class="term-titlebar">
					<div class="traffic" aria-hidden="true">
						<button
							type="button"
							class="dot red"
							aria-label="Close"
							onclick={() => {
								if (!home.saveBusy) home.savePickerItem = null;
							}}
						></button>
						<span class="dot yellow"></span>
						<span class="dot green"></span>
					</div>
					<span class="titlebar-text">~/AuraWatch — Save to playlist</span>
					<span class="titlebar-tag">SAVE</span>
				</div>
			{/if}
			<div class="term-modal-body">
				<h2 id="playlist-picker-title">Save to playlist</h2>
				<p>“{home.savePickerItem.title}” — pick a vibe group.</p>
				<div class="login-prompt-actions">
					{#each home.cloudPlaylists as pl (pl.id)}
						{@const already = pl.items.some(
							(i: CloudPlaylistClient['items'][number]) =>
								i.title.toLowerCase() === home.savePickerItem!.title.toLowerCase()
						)}
						<button
							type="button"
							class="term-btn primary playlist-pick-btn"
							class:already
							disabled={home.saveBusy || already}
							onclick={() => void home.saveToPlaylist(pl.id)}
						>
							{#if home.saveBusy && home.savingListId === pl.id}
								{home.uiTheme === 'minimal' ? 'Saving…' : '[ SAVING... ]'}
							{:else if already}
								In {pl.title}
							{:else}
								{pl.title}
							{/if}
						</button>
					{/each}
					{#if !home.cloudPlaylists.length}
						<button
							type="button"
							class="term-btn primary"
							disabled={home.saveBusy || home.playlistBusy}
							onclick={() => {
								home.newPlaylistTitle = home.newPlaylistTitle.trim() || 'My List';
								void home.createPlaylistAndMaybeSave();
							}}
						>
							{home.playlistBusy || home.saveBusy
								? home.uiTheme === 'minimal'
									? 'Saving…'
									: '[ SAVING... ]'
								: 'Save to My List'}
						</button>
					{/if}
					<div class="playlist-create picker-create">
						<input
							class="playlist-input"
							type="text"
							placeholder="New playlist name…"
							bind:value={home.newPlaylistTitle}
							disabled={home.playlistBusy || home.saveBusy}
							onkeydown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									void home.createPlaylistAndMaybeSave();
								}
							}}
						/>
						<button
							type="button"
							class="term-btn"
							disabled={home.playlistBusy || home.saveBusy || !home.newPlaylistTitle.trim()}
							onclick={() => void home.createPlaylistAndMaybeSave()}
						>
							{home.playlistBusy
								? home.uiTheme === 'minimal'
									? 'Saving…'
									: '[ SAVING... ]'
								: 'Create & save'}
						</button>
					</div>
					<button
						type="button"
						class="term-btn"
						disabled={home.saveBusy}
						onclick={() => (home.savePickerItem = null)}>Cancel</button
					>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	/* bulletproofing the center alignment so it actually floats in the middle */
	.login-prompt-backdrop {
		background: rgba(26, 26, 26, 0.55);
		align-items: center;
		justify-content: center;
		inset: 0;
		width: 100%;
		min-height: 100dvh;
		height: 100dvh;
		overscroll-behavior: none;
	}

	.login-prompt-backdrop.minimal-backdrop {
		background: rgba(8, 8, 12, 0.72);
	}

	.term-modal {
		height: fit-content;
		min-height: 0;
		max-height: 85vh;
		width: 100%;
		max-width: 28rem;
		flex: none;
		align-self: center;
		overflow-y: auto;
	}
	@media (max-width: 1023px) {
		.login-prompt-backdrop:not(.auth-modal-backdrop) {
			align-items: flex-end;
			justify-content: stretch;
			padding: 0;
		}

		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-modal {
			max-width: none;
			width: 100%;
			align-self: stretch;
			margin-top: auto;
			border-bottom-left-radius: 0;
			border-bottom-right-radius: 0;
			max-height: min(88vh, 100%);
		}

		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-modal.modal-desktop,
		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-modal.modal-minimal {
			border-radius: 1.5rem 1.5rem 0 0;
		}

		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-titlebar {
			display: none;
		}
	}


	.auth-modal-backdrop {
		position: fixed !important;
		inset: 0 !important;
		display: flex !important;
		align-items: center !important;
		justify-content: center !important;
		width: 100vw;
		height: 100dvh;
		margin: 0;
		padding: 1rem;
		z-index: 200;
	}

	.auth-modal-backdrop .term-modal {
		margin: auto !important;
		align-self: center !important;
		position: relative !important;
		inset: auto !important;
		top: auto !important;
		left: auto !important;
		right: auto !important;
		bottom: auto !important;
		width: min(28rem, calc(100vw - 2rem));
		max-width: 28rem;
	}

	/* swapping to rounded corners and sans-serif if the user is on the modern theme */
	.term-modal.modal-desktop {
		min-height: 0;
		background: #ffffff;
		border: 2px solid #111111;
		border-radius: 0;
		color: #111111;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		box-shadow: 4px 4px 0 #111111;
	}

	.term-modal.modal-minimal {
		min-height: 0;
		background: #16161c;
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 1rem;
		color: #f3f4f6;
		font-family: 'IBM Plex Sans', system-ui, sans-serif;
		box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.55);
	}

	.term-titlebar {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		height: 28px;
		padding: 0 0.55rem;
		background: #1a1a1a;
		color: #f5f5f5;
		font-size: 0.72rem;
	}
	@media (max-width: 1023px) {
		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-modal.modal-desktop,
		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-modal.modal-minimal {
			border-radius: 1.5rem 1.5rem 0 0;
		}

		.login-prompt-backdrop:not(.auth-modal-backdrop) .term-titlebar {
			display: none;
		}
	}


	.term-titlebar .traffic {
		display: flex;
		align-items: center;
		gap: 0.28rem;
		flex-shrink: 0;
	}

	.term-titlebar .dot {
		width: 9px;
		height: 9px;
		padding: 0;
		border-radius: 50%;
		border: 1px solid rgba(0, 0, 0, 0.35);
		appearance: none;
		display: inline-block;
	}

	.term-titlebar button.dot {
		cursor: pointer;
	}

	.term-titlebar .dot.red {
		background: #ff5f57;
	}

	.term-titlebar .dot.yellow {
		background: #febc2e;
	}

	.term-titlebar .dot.green {
		background: #28c840;
	}

	.term-titlebar .titlebar-text {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 500;
	}

	.term-titlebar .titlebar-tag {
		flex-shrink: 0;
		padding: 0.1rem 0.35rem;
		background: #ff4c00;
		color: #fff;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		line-height: 1.2;
	}

	.term-modal.modal-desktop .term-modal-body {
		padding: 1.1rem 1.15rem 1.2rem;
		background: #ffffff;
	}

	.term-modal.modal-minimal .term-modal-body {
		padding: 1.35rem 1.4rem 1.45rem;
		background: #16161c;
	}

	.term-modal.modal-desktop h2 {
		margin: 0 0 0.35rem;
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: #111;
	}

	.term-modal.modal-minimal h2 {
		margin: 0 0 0.5rem;
		font-size: 1.15rem;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: #f3f4f6;
	}

	.term-modal.modal-desktop p {
		margin: 0 0 0.95rem;
		color: #666;
		font-size: 0.8rem;
		line-height: 1.45;
	}

	.term-modal.modal-minimal p {
		margin: 0 0 1.1rem;
		color: #9ca3af;
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.login-prompt-actions {
		display: grid;
		gap: 0.5rem;
	}

	.term-btn {
		appearance: none;
		cursor: pointer;
	}

	.term-modal.modal-desktop .term-btn {
		border: 2px solid #111;
		border-radius: 0;
		background: #fff;
		color: #111;
		padding: 0.45rem 0.7rem;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.term-modal.modal-minimal .term-btn {
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 0.5rem;
		background: rgba(255, 255, 255, 0.06);
		color: #f3f4f6;
		padding: 0.65rem 0.85rem;
		font-family: inherit;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.01em;
		text-transform: none;
	}

	.term-modal.modal-desktop .term-btn:hover:not(:disabled) {
		border-color: #ff4c00;
		color: #ff4c00;
	}

	.term-modal.modal-minimal .term-btn:hover:not(:disabled) {
		background: rgba(255, 255, 255, 0.1);
		border-color: rgba(255, 255, 255, 0.2);
		color: #fff;
	}

	.term-modal.modal-minimal .term-btn:focus-visible {
		outline: 2px solid #8b7cf7;
		outline-offset: 2px;
	}

	.term-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.term-modal.modal-desktop .term-btn.primary {
		background: #111;
		color: #fff;
	}

	.term-modal.modal-desktop .term-btn.primary:hover:not(:disabled) {
		background: #ff4c00;
		border-color: #111;
		color: #fff;
	}

	.term-modal.modal-minimal .term-btn.primary {
		background: #f3f4f6;
		border-color: transparent;
		color: #0e0e12;
	}

	.term-modal.modal-minimal .term-btn.primary:hover:not(:disabled) {
		background: #fff;
		border-color: transparent;
		color: #0e0e12;
	}

	.term-btn.already {
		opacity: 0.5;
	}

	.term-modal.modal-desktop .playlist-input {
		width: 100%;
		box-sizing: border-box;
		padding: 0.5rem 0.6rem;
		border: 2px solid #111;
		border-radius: 0;
		background: #fff;
		color: #111;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 0.8rem;
		box-shadow: none;
	}

	.term-modal.modal-minimal .playlist-input {
		width: 100%;
		box-sizing: border-box;
		padding: 0.65rem 0.75rem;
		border: 1px solid rgba(255, 255, 255, 0.18);
		border-radius: 0.5rem;
		background: rgba(255, 255, 255, 0.06);
		color: #f3f4f6;
		font-family: inherit;
		font-size: 0.875rem;
		box-shadow: none;
	}

	.term-modal.modal-desktop .playlist-input:focus {
		outline: none;
		border-color: #111;
		box-shadow: 2px 2px 0 #ff4c00;
	}

	.term-modal.modal-minimal .playlist-input:focus {
		outline: none;
		border-color: rgba(139, 124, 247, 0.65);
		box-shadow: 0 0 0 3px rgba(139, 124, 247, 0.25);
	}

	/* Desktop Dark — must come after light modal rules so overrides stick */
	.term-modal.modal-desktop.modal-desk-dark {
		background: #080a0e;
		border-color: #2a2f38;
		color: #e8eaed;
		box-shadow: 4px 4px 0 #2a2f38;
	}

	.term-modal.modal-desktop.modal-desk-dark .term-titlebar {
		background: #050608;
		color: #e8eaed;
	}

	.term-modal.modal-desktop.modal-desk-dark .term-modal-body {
		background: #080a0e;
	}

	.term-modal.modal-desktop.modal-desk-dark h2 {
		color: #e8eaed;
	}

	.term-modal.modal-desktop.modal-desk-dark p {
		color: #8b929e;
	}

	.term-modal.modal-desktop.modal-desk-dark .term-btn {
		border-color: #2a2f38;
		background: #0c0f14;
		color: #e8eaed;
	}

	.term-modal.modal-desktop.modal-desk-dark .term-btn:hover:not(:disabled) {
		border-color: #ff4c00;
		color: #ff4c00;
		background: #141820;
	}

	.term-modal.modal-desktop.modal-desk-dark .term-btn.primary {
		background: #e8eaed;
		border-color: #e8eaed;
		color: #080a0e;
	}

	.term-modal.modal-desktop.modal-desk-dark .term-btn.primary:hover:not(:disabled) {
		background: #ff4c00;
		border-color: #ff4c00;
		color: #fff;
	}

	.term-modal.modal-desktop.modal-desk-dark .playlist-input {
		border-color: #2a2f38;
		background: #0c0f14;
		color: #e8eaed;
	}

	.term-modal.modal-desktop.modal-desk-dark .playlist-input::placeholder {
		color: #8b929e;
	}

	.term-modal.modal-desktop.modal-desk-dark .playlist-input:focus {
		border-color: #ff4c00;
		box-shadow: 2px 2px 0 #ff4c00;
	}

	.playlist-create {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		margin: 0 0 0.85rem;
	}

	.playlist-input {
		flex: 1;
		min-width: 0;
		box-sizing: border-box;
		padding: 0.4rem 0.55rem;
		border: 2px solid #111;
		border-radius: 0;
		background: #fff;
		color: #111;
		font: inherit;
		font-size: 0.75rem;
	}

	.picker-create {
		margin-top: 0.35rem;
		flex-direction: column;
		align-items: stretch;
	}
</style>
