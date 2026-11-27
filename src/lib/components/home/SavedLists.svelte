<script lang="ts">
	import SavedListCard from '$lib/components/SavedListCard.svelte';
	import { fly, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

<div class="aura-list" in:fly={{ y: 8, duration: 280, easing: quintOut }} out:fade={{ duration: 140 }}>
	<div class="rec-list-toolbar">
		<p class="rec-list-header">
			{home.totalSavedCount || home.auraList.length} saved · {home.cloudPlaylists.length || 1} playlist{(home.cloudPlaylists.length || 1) === 1
				? ''
				: 's'}
		</p>
		{#if home.session?.user && home.letterboxdExportable}
			<button type="button" class="share-vibe-btn" onclick={() => void home.copyLetterboxdList()}>
				Letterboxd
			</button>
		{/if}
	</div>

	{#if home.session?.user}
		<div class="playlist-create">
			<input
				class="playlist-input"
				type="text"
				placeholder="New playlist name…"
				bind:value={home.newPlaylistTitle}
				disabled={home.playlistBusy}
				onkeydown={(e) => {
					if (e.key === 'Enter') {
						e.preventDefault();
						void home.createPlaylistOnly();
					}
				}}
			/>
			<button
				type="button"
				class="share-vibe-btn"
				disabled={home.playlistBusy || !home.newPlaylistTitle.trim()}
				onclick={() => void home.createPlaylistOnly()}
			>
				Create
			</button>
		</div>
	{/if}

	{#if home.cloudPlaylists.length}
		{#each home.cloudPlaylists as pl (pl.id)}
			<section class="playlist-group">
				<div class="playlist-head">
					<h3 class="playlist-title">{pl.title}</h3>
					<div class="rec-list-actions">
						<span class="playlist-count">{pl.items.length}</span>
						<button
							type="button"
							class="share-vibe-btn"
							onclick={() => void home.copyPlaylistShare(pl.slug)}
						>
							Share
						</button>
					</div>
				</div>
				{#if pl.items.length}
					{#each pl.items as saved (saved.id)}
						<SavedListCard
							variant={home.uiTheme}
							showRemove
							item={{
								id: saved.id,
								title: saved.title,
								cover: saved.coverUrl || '',
								format: saved.format,
								description: saved.description || undefined,
								providers: saved.providers
							}}
							onRemove={() => home.removeAuraItem(saved.id)}
						/>
					{/each}
				{:else}
					<p class="empty-state playlist-empty">Nothing in this playlist yet.</p>
				{/if}
			</section>
		{/each}
	{:else if home.auraList.length}
		{#each home.auraList as saved (saved.id)}
			<SavedListCard
				variant={home.uiTheme}
				showRemove
				item={{
					id: saved.id,
					title: saved.title,
					cover: saved.cover,
					format: saved.mediaType,
					year: saved.year,
					description: saved.pitch,
					providers: saved.providers
				}}
				onRemove={() => home.removeAuraItem(saved.id)}
			/>
		{/each}
	{:else}
		<p class="empty-state">
			Nothing saved yet — hit Save on a pick and choose a playlist.
		</p>
	{/if}
</div>

<style>
	:global(.desktop) .aura-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
	}

	:global(.desktop) .rec-list-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin: 0 0 0.35rem;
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

	:global(.desktop) .empty-state {
		margin: 0;
		font-size: 0.9rem;
		color: var(--muted);
		text-align: left;
	}

	:global(.minimal) .rec-list-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin: 0 0 0.4rem;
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

	:global(.minimal) .aura-list {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		width: 100%;
	}

	:global(.minimal) .empty-state {
		margin: 0;
		font-size: 0.95rem;
		color: var(--muted);
		text-align: left;
	}
	@media (max-width: 1023px) {
		/* adding generous touch padding to all buttons so they meet mobile ergonomics standards */
		:global(.desktop) .share-vibe-btn,
		:global(.minimal) .share-vibe-btn {
			min-height: 44px;
			padding: 0.625rem 1rem;
			box-sizing: border-box;
		}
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

	:global(.minimal) .playlist-input {
		border: 1px solid rgba(255, 255, 255, 0.18);
		background: rgba(255, 255, 255, 0.06);
		color: #f3f4f6;
		border-radius: 6px;
	}

	.playlist-group {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		margin-bottom: 1.1rem;
		padding-bottom: 0.85rem;
		border-bottom: 2px solid #111;
	}

	:global(.minimal) .playlist-group {
		border-bottom-color: rgba(255, 255, 255, 0.12);
	}

	.playlist-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.playlist-title {
		margin: 0;
		font-size: 0.82rem;
		font-weight: 800;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.playlist-count {
		font-size: 0.65rem;
		font-weight: 700;
		color: #666;
	}

	:global(.minimal) .playlist-count {
		color: #9ca3af;
	}

	.playlist-empty {
		margin: 0;
		font-size: 0.8rem;
	}
</style>
