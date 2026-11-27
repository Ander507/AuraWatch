<script lang="ts">
	import MusicPlatformSelector from '$lib/components/MusicPlatformSelector.svelte';
	import LikeTitleSelect from '$lib/components/LikeTitleSelect.svelte';
	import PlatformSelect from '$lib/components/PlatformSelect.svelte';
	import RegionSelect from '$lib/components/RegionSelect.svelte';
	import {
		FORMAT_OPTIONS,
		PRICE_RANGE_OPTIONS,
		SERIES_LENGTH_OPTIONS,
		DECADE_OPTIONS,
		MATURITY_OPTIONS
	} from '$lib/home/options';
	import { BOARD_GAMES_SOON_COPY } from '$lib/boardGamesGate';
	import { ROBLOX_SOON_COPY } from '$lib/robloxGate';
	import { slide, fade } from 'svelte/transition';
	import { RUNTIME_OPTIONS } from '$lib/runtimeBudget';
	import { STREAM_SERVICES } from '$lib/myServices';
	import { REC_DEPTH_OPTIONS } from '$lib/recDepth';
	import { CONTENT_LANGUAGES } from '$lib/languages';
	import { getHome } from '$lib/home/homeState.svelte';

	const home = getHome();
</script>

<form class="vibe-form" onsubmit={home.findMyVibe}>
	<!-- adding bottom padding to the form so users can actually scroll down to the bottom inputs -->
	<div class="form-stack max-lg:pb-32">
	<div class="field">
		<span class="field-label" id="format-label">Format</span>
		<!-- nuking the grid layout for flex pills because that empty square was driving me crazy -->
		<!-- ripping off the coming soon badge because board games are officially live -->
		<div class="format-pills" role="group" aria-labelledby="format-label">
			{#each FORMAT_OPTIONS as opt (opt.id)}
				<button
					type="button"
					class="format-pill"
					class:active={home.selectedTypes.includes(opt.id)}
					aria-pressed={home.selectedTypes.includes(opt.id)}
					onclick={() => home.toggleFormat(opt.id)}
					disabled={home.isLoading}
				>
					{opt.label}
				</button>
			{/each}
			<button
				type="button"
				class="format-pill full-vibe-pill"
				class:active={home.isFullVibe}
				aria-pressed={home.isFullVibe}
				disabled={home.isLoading}
				onclick={() => home.runFullVibe()}
				title="Movie/show + music + snack for one vibe"
			>
				Full Vibe
			</button>
		</div>
		{#if home.isFullVibe}
			<p class="field-hint">Wildcard mode — movie/show + music + snack for one vibe</p>
		{:else if home.boardGamesSoon}
			<p class="field-hint">{BOARD_GAMES_SOON_COPY.eyebrow} — picks stay parked until review clears</p>
		{:else if home.robloxSoon}
			<p class="field-hint">{ROBLOX_SOON_COPY.eyebrow} — picks stay parked until catalog is stable</p>
		{/if}
	</div>

	{#if home.isSongs || home.isFullVibe}
		<div class="field">
			<MusicPlatformSelector
				variant={home.uiTheme === 'minimal' ? 'minimal' : 'desktop'}
				bind:value={home.musicPlatform}
				disabled={home.isLoading}
				onchange={home.onMusicPlatformChange}
			/>
		</div>
	{/if}

	<!-- tucking the massive genre list into an accordion so it doesn't eat the whole screen -->
	<div class="field">
		<details class="genre-acc">
			<summary class="genre-acc-summary">
				Show Genres
				{#if home.selectedGenres.length}
					<span class="genre-acc-count">{home.selectedGenres.length}</span>
				{/if}
			</summary>
			<span class="field-label genre-acc-desk-label" id="genre-label">Genres</span>
			<div class="genre-grid" role="group" aria-labelledby="genre-label">
				{#each home.visibleGenres as g (g)}
					<button
						type="button"
						class="genre-toggle"
						class:active={home.selectedGenres.includes(g)}
						aria-pressed={home.selectedGenres.includes(g)}
						onclick={() => home.toggleGenre(g)}
						disabled={home.isLoading}
					>
						<span class="genre-mark" aria-hidden="true"></span>
						{g}
					</button>
				{/each}
			</div>
		</details>
	</div>

	{#if !home.isFullVibe}
		<div class="field">
			<label class="field-label" for="like-title">
				{home.isGames
					? 'Like these games'
					: home.isRoblox
						? 'Like these Roblox experiences'
						: home.isBoardGames
							? 'Like these board games'
							: home.isBooks
								? 'Like these books'
								: home.isSongs
									? 'Like these'
									: 'Like these titles'}
				<span class="optional">(optional)</span>
			</label>
			<LikeTitleSelect
				id="like-title"
				bind:values={home.likeTitles}
				disabled={home.isLoading}
				variant={home.uiTheme === 'desktop' ? 'desktop' : 'dark'}
				kind={home.isGames
					? 'games'
					: home.isRoblox
						? 'roblox'
						: home.isBoardGames
							? 'boardgames'
							: home.isBooks
								? 'books'
								: home.isSongs
									? 'music'
									: 'media'}
				language={home.selectedLanguage}
			/>
			<p class="field-hint">
				{home.isGames
					? 'Add games — find titles in the same vibe'
					: home.isRoblox
						? 'Add Roblox experiences — find neighbors in the same vibe'
						: home.isBoardGames
							? 'Add tabletop titles — find games in the same vibe'
							: home.isBooks
								? 'Add books or manga — find neighbors in tone'
								: home.isSongs
									? 'Add songs or artists — find tracks in the same vibe'
									: 'Add one or more — find something in the same vein'}
			</p>
		</div>
	{/if}

	{#if home.isGames}
		<div class="field">
			<label class="field-label" for="platforms"
				>Platforms <span class="optional">(optional)</span></label
			>
			<PlatformSelect
				id="platforms"
				bind:values={home.selectedPlatforms}
				disabled={home.isLoading}
				variant={home.uiTheme === 'desktop' ? 'desktop' : 'dark'}
			/>
			<p class="field-hint">Only suggest games natively on these platforms.</p>
		</div>
		<div class="field">
			<span class="field-label" id="price-range-label">Price range</span>
			<div
				class="segment price-segment"
				role="group"
				aria-labelledby="price-range-label"
			>
				{#each PRICE_RANGE_OPTIONS as opt (opt.id || 'any')}
					<button
						type="button"
						class="segment-btn maturity-btn"
						class:active={home.selectedPriceRange === opt.id}
						aria-pressed={home.selectedPriceRange === opt.id}
						aria-label="{opt.label}, {opt.hint}"
						onclick={() => (home.selectedPriceRange = opt.id)}
						disabled={home.isLoading}
					>
						<span class="maturity-label">{opt.label}</span>
						<span class="maturity-certs">{opt.hint}</span>
					</button>
				{/each}
			</div>
			<p class="field-hint">Steers game picks by typical store price tier.</p>
		</div>
	{/if}

	{#if home.showSeriesLength}
		<div class="field">
			<span class="field-label" id="series-length-label">Series length</span>
			<div
				class="segment price-segment series-length-segment"
				role="group"
				aria-labelledby="series-length-label"
			>
				{#each SERIES_LENGTH_OPTIONS as opt (opt.id || 'any')}
					<button
						type="button"
						class="segment-btn maturity-btn"
						class:active={home.selectedSeasonCount === opt.id}
						aria-pressed={home.selectedSeasonCount === opt.id}
						aria-label="{opt.label}, {opt.hint}"
						onclick={() => (home.selectedSeasonCount = opt.id)}
						disabled={home.isLoading}
					>
						<span class="maturity-label">{opt.label}</span>
						<span class="maturity-certs">{opt.hint}</span>
					</button>
				{/each}
			</div>
			<p class="field-hint">How many seasons — miniseries through long binge.</p>
		</div>
	{/if}

	{#if home.isMediaLane}
		<div class="field region-field">
			<label class="field-label" for="region">Streaming region</label>
			<RegionSelect
				id="region"
				bind:value={home.watchRegion}
				onchange={home.onWatchRegionChange}
				disabled={home.isLoading}
				variant={home.uiTheme === 'minimal' ? 'minimal' : 'desktop'}
			/>
			<p class="field-hint">Used for Where to Watch providers</p>
		</div>
	{/if}

	<div class="field">
		<label class="field-label" for="vibe"
			>Notes <span class="optional">(optional)</span></label
		>
		<textarea
			id="vibe"
			class="vibe-input"
			bind:value={home.vibePrompt}
			onkeydown={home.onKeyDown}
			placeholder={home.isFullVibe
				? 'rainy sunday cozy, neon date night, slow morning…'
				: home.isRoblox
					? 'obby with friends, tycoon grind, horror roleplay…'
					: home.isBoardGames
						? 'cozy 2-player engine builder, loud party game…'
						: home.isBooks
							? 'quiet fantasy, bingeable manga, literary thriller…'
							: home.isGames
								? 'competitive tactical shooter, cozy farming, deep crafting…'
								: home.isSongs
									? 'late night drive, soft vocals, no pop…'
									: 'cyberpunk vibe, cozy ending, or movies with Nightcall / Radiohead…'}
			rows="3"
			disabled={home.isLoading}
		></textarea>
	</div>

	<button
		type="button"
		class="advanced-toggle"
		aria-expanded={home.showAdvanced}
		onclick={() => (home.showAdvanced = !home.showAdvanced)}
	>
		<span class="advanced-toggle-label">
			{home.showAdvanced ? 'Hide advanced' : 'Advanced Filters'}
		</span>
		{#if home.activeAdvancedCount > 0}
			<span class="advanced-toggle-badge" title="{home.activeAdvancedCount} active"
				>{home.activeAdvancedCount}</span
			>
		{/if}
		<span class="advanced-toggle-chevron" aria-hidden="true"
			>{home.showAdvanced ? '▲' : '▼'}</span
		>
	</button>

	{#if home.showAdvanced}
		<div class="advanced-fields" transition:slide={{ duration: 200 }}>
			<!-- tonight extras live here so the main form stays skim-friendly -->
			<div class="field tonight-pack">
				<span class="field-label" id="runtime-label">Tonight clock</span>
				<div class="segment price-segment" role="group" aria-labelledby="runtime-label">
					{#each RUNTIME_OPTIONS as opt (opt.id || 'any-len')}
						<button
							type="button"
							class="segment-btn maturity-btn"
							class:active={home.selectedRuntime === opt.id}
							aria-pressed={home.selectedRuntime === opt.id}
							aria-label="{opt.label}, {opt.hint}"
							onclick={() => (home.selectedRuntime = opt.id)}
							disabled={home.isLoading}
						>
							<span class="maturity-label">{opt.label}</span>
							<span class="maturity-certs">{opt.hint}</span>
						</button>
					{/each}
				</div>
			</div>

			{#if home.isMediaLane}
				<div class="field">
					<span class="field-label" id="services-label">On my apps</span>
					<div class="service-pins" role="group" aria-labelledby="services-label">
						{#each STREAM_SERVICES as svc (svc.id)}
							<button
								type="button"
								class="era-chip service-pin"
								class:active={home.myServices.includes(svc.id)}
								aria-pressed={home.myServices.includes(svc.id)}
								onclick={() => home.toggleMyService(svc.id)}
								disabled={home.isLoading}
							>
								{svc.label}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			{#if home.recentVibes.length}
				<div class="field">
					<span class="field-label">Recent vibes</span>
					<div class="service-pins">
						{#each home.recentVibes as rv (rv.id)}
							<button
								type="button"
								class="era-chip"
								onclick={() => home.restoreRecent(rv)}
								disabled={home.isLoading}
							>
								{rv.label}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			<div class="field">
				<label class="field-label" for="anti-vibe"
					>Exclude / Anti-vibe <span class="optional">(optional)</span></label
				>
				<textarea
					id="anti-vibe"
					class="vibe-input anti-vibe-input"
					bind:value={home.antiVibe}
					placeholder="horror, romance, jump scares…"
					rows="2"
					disabled={home.isLoading}
				></textarea>
			</div>

			<div class="field">
				<span class="field-label" id="decade-label">Decade / Era</span>
				<div class="segment decade-segment" role="group" aria-labelledby="decade-label">
					{#each DECADE_OPTIONS as opt (opt.id || 'any')}
						<button
							type="button"
							class="segment-btn"
							class:active={home.selectedDecade === opt.id}
							aria-pressed={home.selectedDecade === opt.id}
							onclick={() => (home.selectedDecade = opt.id)}
							disabled={home.isLoading}
						>
							{opt.label}
						</button>
					{/each}
				</div>
			</div>

			<div class="field weight-field">
				<div class="weight-label-row">
					<label class="field-label" for="notes-weight">Match priority</label>
					<span class="weight-value">{home.notesWeightLabel} · {home.notesWeight}</span>
				</div>
				<div class="weight-slider-row">
					<span class="weight-end" aria-hidden="true">Similar-to</span>
					<input
						id="notes-weight"
						class="weight-slider"
						type="range"
						min="0"
						max="100"
						step="5"
						value={home.notesWeight}
						oninput={(e) => {
							home.notesWeight = Number(e.currentTarget.value);
						}}
						disabled={home.isLoading}
					/>
					<span class="weight-end" aria-hidden="true">Notes</span>
				</div>
			<p class="field-hint">
				{home.likeTitles.length
					? 'Default favors Notes when both are set. Drag left to lean on liked titles.'
					: 'Add like-titles to use Similar-to. Default (70) favors Notes.'}
			</p>
		</div>

		<div class="field">
			<span class="field-label" id="depth-label">Obscurity / Niche</span>
			<div class="segment price-segment" role="group" aria-labelledby="depth-label">
				{#each REC_DEPTH_OPTIONS as opt (opt.id)}
					<button
						type="button"
						class="segment-btn maturity-btn"
						class:active={home.recDepth === opt.id}
						aria-pressed={home.recDepth === opt.id}
						aria-label="{opt.label}, {opt.hint}"
						onclick={() => (home.recDepth = opt.id)}
						disabled={home.isLoading}
					>
						<span class="maturity-label">{opt.label}</span>
						<span class="maturity-certs">{opt.hint}</span>
					</button>
				{/each}
			</div>
			<p class="field-hint">Steer how well-known the picks are — hidden gems hunt niche and cult titles.</p>
		</div>

		{#if home.isMediaLane}
				<div class="field">
					<span class="field-label" id="maturity-label">Content rating</span>
					<div
						class="segment maturity-segment"
						role="group"
						aria-labelledby="maturity-label"
					>
						{#each MATURITY_OPTIONS as opt (opt.id || 'any')}
							{@const certs = opt.mediaCerts}
							<button
								type="button"
								class="segment-btn maturity-btn"
								class:active={home.selectedMaturity === opt.id}
								aria-pressed={home.selectedMaturity === opt.id}
								aria-label="{opt.label}, {certs}"
								onclick={() => (home.selectedMaturity = opt.id)}
								disabled={home.isLoading}
							>
								<span class="maturity-label">{opt.label}</span>
								<span class="maturity-certs">{certs}</span>
							</button>
						{/each}
					</div>
					<p class="field-hint">Shown on picks as TMDB age badges (G, PG-13, R…).</p>
				</div>

				<div class="field language-field">
					<label class="field-label" for="language">Language</label>
					<select
						id="language"
						class="lang-select"
						bind:value={home.selectedLanguage}
						onchange={home.persistLanguage}
						disabled={home.isLoading}
					>
						{#each CONTENT_LANGUAGES as lang (lang.code)}
							<option value={lang.code}>{lang.label}</option>
						{/each}
					</select>
					<p class="field-hint">Titles & descriptions from TMDB in this language</p>
				</div>
			{/if}
		</div>
	{/if}

	</div>

	<!-- swapping the glitchy gradient for a solid background so the buttons don't bleed into the text -->
	<div
		class="cta-row max-lg:sticky max-lg:bottom-[80px] max-lg:z-20 max-lg:border-t max-lg:border-black/10 max-lg:bg-[var(--window,var(--bg,#ffffff))] max-lg:pt-4 max-lg:pb-4"
	>
		<button class="cta" type="submit" disabled={home.isLoading || !home.canSubmit || home.boardGamesSoon || home.robloxSoon}>
			{#if home.isLoading}
				<span class="spinner" aria-hidden="true"></span>
				{home.uiTheme === 'minimal' ? 'Searching…' : 'searching…'}
			{:else if home.boardGamesSoon || home.robloxSoon}
				{home.uiTheme === 'minimal' ? 'Coming soon' : 'coming soon'}
			{:else if home.isSongs}
				{home.uiTheme === 'minimal' ? 'Get song picks' : 'get song picks'}
			{:else if home.isGames}
				{home.uiTheme === 'minimal' ? 'Get game picks' : 'get game picks'}
			{:else if home.isRoblox}
				{home.uiTheme === 'minimal' ? 'Get Roblox picks' : 'get roblox picks'}
			{:else if home.isBoardGames}
				{home.uiTheme === 'minimal' ? 'Get board game picks' : 'get board game picks'}
			{:else}
				{home.uiTheme === 'minimal' ? 'Get picks' : 'get picks'}
			{/if}
		</button>
		<button
			type="button"
			class="cta cta-surprise"
			disabled={home.isLoading || home.boardGamesSoon || home.robloxSoon}
			onclick={() => void home.surpriseMe()}
		>
			{home.uiTheme === 'minimal' ? 'Surprise me' : 'surprise me'}
		</button>
		<button
			type="button"
			class="cta cta-surprise cta-sky"
			disabled={home.isLoading || home.boardGamesSoon || home.robloxSoon}
			onclick={() => void home.surpriseFromSky()}
		>
			{home.uiTheme === 'minimal' ? 'Match the sky' : 'match the sky'}
		</button>
	</div>
</form>

{#if home.errMsg}
	<p class="err" transition:fade={{ duration: 200 }}>{home.errMsg}</p>
{/if}

<style>
	/* tucking the massive genre list into an accordion so it doesn't eat the whole screen */
	.genre-acc {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.genre-acc-summary {
		list-style: none;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.45rem;
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--muted, #9ca3af);
		padding: 0.55rem 0;
	}

	.genre-acc-summary::-webkit-details-marker {
		display: none;
	}

	.genre-acc-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.25rem;
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		background: var(--accent, #8b7cf7);
		color: #fff;
		font-size: 0.65rem;
	}

	.genre-acc-desk-label {
		display: none;
	}

	.genre-acc:not([open]) .genre-grid,
	.genre-acc:not([open]) .genre-acc-desk-label {
		display: none;
	}
	@media (min-width: 1024px) {
		.genre-acc > summary {
			display: none;
		}

		.genre-acc-desk-label {
			display: block;
		}

		.genre-acc .genre-grid,
		.genre-acc:not([open]) .genre-grid {
			display: flex !important;
		}
	}


	:global(.desktop) .vibe-form {
		display: flex;
		flex-direction: column;
		gap: 1.05rem;
	}

	.form-stack {
		display: flex;
		flex-direction: column;
		gap: inherit;
	}

	:global(.desktop) .field {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	:global(.desktop) .field-label {
		font-size: 0.68rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--muted);
	}

	:global(.desktop) .optional {
		text-transform: none;
		letter-spacing: 0;
		font-weight: 400;
		opacity: 0.8;
	}

	:global(.desktop) .field-hint {
		margin: 0;
		font-size: 0.7rem;
		color: var(--muted);
	}

	:global(.desktop) .advanced-toggle {
		appearance: none;
		display: flex;
		align-items: center;
		gap: 0.45rem;
		width: 100%;
		padding: 0.55rem 0.7rem;
		font: inherit;
		font-size: 0.68rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--muted);
		background: transparent;
		border: 2px solid var(--line);
		border-radius: 0;
		cursor: pointer;
		text-align: left;
	}

	:global(.desktop) .advanced-toggle:hover {
		color: var(--text);
		border-color: color-mix(in srgb, var(--muted) 70%, var(--line));
		background: color-mix(in srgb, var(--window) 92%, var(--muted));
	}

	:global(.desktop) .advanced-toggle:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	:global(.desktop) .advanced-toggle-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.15rem;
		height: 1.15rem;
		padding: 0 0.28rem;
		font-size: 0.62rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0;
		text-transform: none;
		color: var(--on-accent);
		background: var(--accent);
		border-radius: 0;
	}

	:global(.desktop) .advanced-toggle-chevron {
		margin-left: auto;
		font-size: 0.58rem;
		opacity: 0.75;
	}

	:global(.desktop) .advanced-fields {
		display: flex;
		flex-direction: column;
		gap: 1.05rem;
	}

	:global(.desktop) .weight-label-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
	}

	:global(.desktop) .weight-value {
		font-size: 0.68rem;
		font-weight: 600;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	:global(.desktop) .weight-slider-row {
		display: grid;
		grid-template-columns: auto 1fr auto;
		gap: 0.55rem;
		align-items: center;
	}

	:global(.desktop) .weight-end {
		font-size: 0.58rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--muted);
		white-space: nowrap;
	}

	:global(.desktop) .weight-slider {
		width: 100%;
		margin: 0;
		accent-color: var(--accent);
		cursor: pointer;
	}

	:global(.desktop) .weight-slider:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	:global(.desktop) .region-field :global(.region-select) {
		width: 100%;
	}

	:global(.desktop) .segment {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0;
		border: 2px solid var(--line);
		border-radius: 0;
		overflow: hidden;
		background: var(--window);
	}

	:global(.desktop) .segment-btn {
		appearance: none;
		border: none;
		border-right: 2px solid var(--line);
		cursor: pointer;
		border-radius: 0;
		padding: 0.55rem 0.2rem;
		font: inherit;
		font-size: 0.68rem;
		font-weight: 500;
		color: var(--muted);
		background: transparent;
	}

	:global(.desktop) .segment-btn:last-child {
		border-right: none;
	}

	:global(.desktop) .segment-btn:hover:not(:disabled):not(.active) {
		color: var(--ink);
		background: var(--hover);
	}

	:global(.desktop) .segment-btn.active {
		color: var(--on-accent);
		background: var(--accent);
		font-weight: 700;
	}

	:global(.desktop) .segment-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* nuking the grid layout for flex pills because that empty square was driving me crazy */
	:global(.desktop) .format-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}

	:global(.desktop) .format-pill {
		appearance: none;
		border: 2px solid var(--line);
		background: var(--window);
		color: var(--ink);
		cursor: pointer;
		font: inherit;
		font-size: 0.72rem;
		font-weight: 600;
		padding: 0.4rem 0.85rem;
		border-radius: 999px;
		line-height: 1.2;
		transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
	}

	:global(.desktop) .format-pill:hover:not(:disabled):not(.active) {
		border-color: var(--accent);
		color: var(--accent);
	}

	:global(.desktop) .format-pill.active {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--on-accent);
	}

	:global(.desktop) .format-pill:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	:global(.desktop) .format-pill.full-vibe-pill {
		border-color: var(--accent);
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 35%, transparent);
	}

	:global(.desktop) .format-pill.full-vibe-pill.active {
		box-shadow: 2px 2px 0 var(--line);
	}

	:global(.desktop) .maturity-segment {
		grid-template-columns: repeat(4, 1fr);
	}

	:global(.desktop) .maturity-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.15rem;
		padding: 0.45rem 0.15rem 0.5rem;
		line-height: 1.15;
	}

	:global(.desktop) .maturity-label {
		font-size: 0.68rem;
		font-weight: inherit;
	}

	:global(.desktop) .maturity-certs {
		font-size: 0.58rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		opacity: 0.72;
		white-space: nowrap;
	}

	:global(.desktop) .maturity-btn.active .maturity-certs {
		opacity: 0.95;
	}

	:global(.desktop) .price-segment {
		grid-template-columns: repeat(5, 1fr);
	}
	@media (max-width: 640px) {
		:global(.desktop) .format-pill {
			font-size: 0.68rem;
			padding: 0.35rem 0.7rem;
		}
	}

	@media (max-width: 560px) {
		:global(.desktop) .segment:not(.format-segment):not(.decade-segment):not(.maturity-segment):not(
				.price-segment
			) {
			grid-template-columns: repeat(2, 1fr);
		}

		:global(.desktop) .segment:not(.format-segment):not(.decade-segment):not(.maturity-segment):not(
				.price-segment
			) .segment-btn:nth-child(2n) {
			border-right: none;
		}

		:global(.desktop) .segment:not(.format-segment):not(.decade-segment):not(.maturity-segment):not(
				.price-segment
			) .segment-btn:nth-child(-n + 2) {
			border-bottom: 2px solid var(--line);
		}

		:global(.desktop) .price-segment {
			grid-template-columns: repeat(3, 1fr);
		}

		:global(.desktop) .price-segment .segment-btn {
			border-right: 2px solid var(--line);
			border-bottom: 2px solid var(--line);
		}

		:global(.desktop) .price-segment .segment-btn:nth-child(3n) {
			border-right: none;
		}

		:global(.desktop) .price-segment .segment-btn:nth-child(n + 4) {
			border-bottom: none;
		}
	}


	:global(.desktop) .decade-segment {
		grid-template-columns: repeat(6, 1fr);
	}
	@media (max-width: 560px) {
		:global(.desktop) .decade-segment {
			grid-template-columns: repeat(3, 1fr);
		}

		:global(.desktop) .decade-segment .segment-btn {
			border-right: 2px solid var(--line);
			border-bottom: 2px solid var(--line);
		}

		:global(.desktop) .decade-segment .segment-btn:nth-child(3n) {
			border-right: none;
		}

		:global(.desktop) .decade-segment .segment-btn:nth-child(n + 4) {
			border-bottom: none;
		}
	}


	:global(.desktop) .genre-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.1rem 0.85rem;
		max-height: 7.5rem;
		overflow-y: auto;
		padding: 0.1rem 0;
		scrollbar-width: thin;
		scrollbar-color: var(--muted) transparent;
	}

	:global(.desktop) .genre-toggle {
		appearance: none;
		border: none;
		cursor: pointer;
		border-radius: 0;
		padding: 0.25rem 0;
		font: inherit;
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--muted);
		background: transparent;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		border-bottom: 1px solid transparent;
	}

	:global(.desktop) .genre-toggle:hover:not(:disabled):not(.active) {
		color: var(--ink);
	}

	:global(.desktop) .genre-toggle.active {
		color: var(--ink);
		font-weight: 700;
		border-bottom-color: var(--accent);
	}

	:global(.desktop) .genre-toggle:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	:global(.desktop) .genre-mark {
		width: 0.7rem;
		height: 0.7rem;
		border: 2px solid var(--line);
		border-radius: 0;
		box-sizing: border-box;
		flex-shrink: 0;
		background: transparent;
		position: relative;
	}

	:global(.desktop) .genre-toggle.active .genre-mark {
		border-color: var(--accent);
		background: var(--accent);
	}

	:global(.desktop) .genre-toggle.active .genre-mark::after {
		content: '';
		position: absolute;
		left: 0.12rem;
		top: 0;
		width: 0.18rem;
		height: 0.34rem;
		border: solid #fff;
		border-width: 0 1.5px 1.5px 0;
		transform: rotate(45deg);
	}

	:global(.desktop) .vibe-input {
		width: 100%;
		resize: none;
		border-radius: 0;
		border: 2px solid var(--line);
		background: var(--window);
		color: var(--ink);
		padding: 0.55rem 0.65rem;
		font: inherit;
		font-size: 0.85rem;
		line-height: 1.5;
		outline: none;
		box-sizing: border-box;
	}

	:global(.desktop) .vibe-input::placeholder {
		color: var(--muted);
		opacity: 0.75;
	}

	:global(.desktop) .vibe-input:focus {
		border-color: var(--accent);
		outline: none;
	}

	:global(.desktop) .vibe-input:disabled {
		opacity: 0.55;
	}

	:global(.desktop) .cta-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
		margin-top: 0.2rem;
		align-items: stretch;
	}
	@media (max-width: 1023px) {
		:global(.desktop) .cta-row,
		:global(.minimal) .cta-row {
			position: sticky;
			bottom: 80px;
			z-index: 20;
			padding: 1rem 0;
			margin-top: 0;
			background: var(--window, var(--bg, #ffffff));
			border-top: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
		}

		.form-stack {
			padding-bottom: 8rem;
		}

		:global(.desktop) .genre-grid,
		:global(.minimal) .genre-grid {
			max-height: min(42vh, 16rem);
		}
	}


	:global(.desktop) .cta {
		appearance: none;
		border: 2px solid var(--accent);
		cursor: pointer;
		border-radius: 0;
		padding: 0.75rem 1.1rem;
		font: inherit;
		font-weight: 700;
		font-size: 0.82rem;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--on-accent);
		background: var(--accent);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 0;
		flex: 1 1 auto;
		min-width: 8rem;
	}

	:global(.desktop) .cta:hover:not(:disabled) {
		filter: brightness(1.05);
	}

	:global(.desktop) .cta:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	:global(.desktop) .cta-surprise {
		flex: 0 1 auto;
		color: var(--ink);
		background: var(--window);
		border-color: var(--line);
	}

	:global(.desktop) .cta-surprise:hover:not(:disabled) {
		filter: none;
		border-color: var(--accent);
		color: var(--accent);
	}

	:global(.desktop) .cta-sky {
		letter-spacing: 0.02em;
	}

	:global(.desktop) .lang-select {
		width: 100%;
		border: 2px solid var(--line);
		background: var(--window);
		color: var(--ink);
		font: inherit;
		font-size: 0.9rem;
		padding: 0.45rem 0.55rem;
		appearance: auto;
	}

	:global(.desktop) .lang-select:focus {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	:global(.desktop) .spinner {
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 50%;
		border: 2px solid rgba(255, 255, 255, 0.35);
		border-top-color: #fff;
		animation: spin 0.7s linear infinite;
	}

	:global(.desktop) .err {
		margin: 0.9rem 0 0;
		color: var(--accent);
		font-size: 0.8rem;
	}

	:global(.desktop) .era-chip {
		appearance: none;
		border: 1.5px solid var(--line);
		background: var(--panel);
		color: var(--ink);
		cursor: pointer;
		padding: 0.28rem 0.55rem;
		font: inherit;
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	:global(.desktop) .era-chip.active {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--accent);
	}

	:global(.desktop) .service-pins {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	:global(.desktop) .era-chip.service-pin {
		padding: 0.22rem 0.45rem;
	}

	:global(.minimal) .era-chip {
		appearance: none;
		border: 1px solid rgba(160, 140, 240, 0.4);
		background: rgba(255, 255, 255, 0.04);
		color: var(--ink);
		cursor: pointer;
		border-radius: 999px;
		padding: 0.3rem 0.7rem;
		font: inherit;
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	:global(.minimal) .era-chip.active {
		background: rgba(160, 140, 240, 0.28);
		border-color: rgba(160, 140, 240, 0.85);
		color: #c4b5fd;
	}

	:global(.minimal) .service-pins {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	:global(.minimal) .era-chip.service-pin {
		padding: 0.25rem 0.55rem;
	}

	:global(.minimal) .vibe-form {
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
	}

	:global(.minimal) .field {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	:global(.minimal) .field-label {
		font-size: 0.72rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--muted);
	}

	:global(.minimal) .optional {
		text-transform: none;
		letter-spacing: 0;
		font-weight: 400;
		opacity: 0.85;
	}

	:global(.minimal) .field-hint {
		margin: 0;
		font-size: 0.75rem;
		color: var(--muted);
	}

	:global(.minimal) .advanced-toggle {
		appearance: none;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.65rem 0.85rem;
		font: inherit;
		font-size: 0.72rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--muted);
		background: transparent;
		border: 1px solid var(--line);
		border-radius: 8px;
		cursor: pointer;
		text-align: left;
	}

	:global(.minimal) .advanced-toggle:hover {
		color: var(--text);
		border-color: rgba(160, 140, 240, 0.45);
		background: rgba(255, 255, 255, 0.03);
	}

	:global(.minimal) .advanced-toggle:focus-visible {
		outline: 2px solid rgba(160, 140, 240, 0.7);
		outline-offset: 2px;
	}

	:global(.minimal) .advanced-toggle-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.2rem;
		height: 1.2rem;
		padding: 0 0.3rem;
		font-size: 0.65rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0;
		text-transform: none;
		color: #0e0e12;
		background: var(--accent);
		border-radius: 999px;
	}

	:global(.minimal) .advanced-toggle-chevron {
		margin-left: auto;
		font-size: 0.62rem;
		opacity: 0.7;
	}

	:global(.minimal) .advanced-fields {
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
	}

	:global(.minimal) .weight-label-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
	}

	:global(.minimal) .weight-value {
		font-size: 0.72rem;
		font-weight: 500;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	:global(.minimal) .weight-slider-row {
		display: grid;
		grid-template-columns: auto 1fr auto;
		gap: 0.6rem;
		align-items: center;
	}

	:global(.minimal) .weight-end {
		font-size: 0.62rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--muted);
		white-space: nowrap;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
	}

	:global(.minimal) .weight-slider {
		width: 100%;
		margin: 0;
		accent-color: var(--accent);
		cursor: pointer;
	}

	:global(.minimal) .weight-slider:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	:global(.minimal) .region-field :global(.region-select) {
		width: 100%;
	}

	:global(.minimal) .segment {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0;
		border: 1px solid var(--line);
		border-radius: 8px;
		overflow: hidden;
		background: var(--panel);
	}

	:global(.minimal) .segment-btn {
		appearance: none;
		border: none;
		border-right: 1px solid var(--line);
		cursor: pointer;
		border-radius: 0;
		padding: 0.55rem 0.15rem;
		font: inherit;
		font-size: 0.72rem;
		font-weight: 400;
		color: var(--muted);
		background: transparent;
	}

	:global(.minimal) .segment-btn:last-child {
		border-right: none;
	}

	:global(.minimal) .segment-btn:hover:not(:disabled):not(.active) {
		color: var(--ink);
		background: rgba(255, 255, 255, 0.04);
	}

	:global(.minimal) .segment-btn.active {
		color: #0e0e12;
		background: #f3f4f6;
		font-weight: 600;
	}

	:global(.minimal) .segment-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	:global(.minimal) .format-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}

	:global(.minimal) .format-pill {
		appearance: none;
		border: 1px solid var(--line);
		background: transparent;
		color: var(--muted);
		cursor: pointer;
		font: inherit;
		font-size: 0.78rem;
		font-weight: 500;
		padding: 0.4rem 0.9rem;
		border-radius: 999px;
		line-height: 1.2;
	}

	:global(.minimal) .format-pill:hover:not(:disabled):not(.active) {
		color: var(--ink);
		border-color: rgba(160, 140, 240, 0.45);
	}

	:global(.minimal) .format-pill.active {
		color: #0e0e12;
		background: #f3f4f6;
		border-color: #f3f4f6;
		font-weight: 600;
	}

	:global(.minimal) .format-pill:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	:global(.minimal) .format-pill.full-vibe-pill {
		border-color: rgba(160, 140, 240, 0.55);
		box-shadow: 0 0 16px rgba(124, 108, 240, 0.25);
	}

	:global(.minimal) .format-pill.full-vibe-pill.active {
		background: rgba(124, 108, 240, 0.85);
		border-color: transparent;
		color: #fff;
	}

	:global(.minimal) .maturity-segment {
		grid-template-columns: repeat(4, 1fr);
	}

	:global(.minimal) .maturity-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.12rem;
		padding: 0.48rem 0.12rem 0.52rem;
		line-height: 1.15;
	}

	:global(.minimal) .maturity-label {
		font-size: 0.72rem;
		font-weight: inherit;
	}

	:global(.minimal) .maturity-certs {
		font-size: 0.6rem;
		font-weight: 500;
		letter-spacing: 0.02em;
		opacity: 0.65;
		white-space: nowrap;
	}

	:global(.minimal) .maturity-btn.active .maturity-certs {
		opacity: 0.9;
	}

	:global(.minimal) .price-segment {
		grid-template-columns: repeat(5, 1fr);
	}
	@media (max-width: 640px) {
		:global(.minimal) .format-pill {
			font-size: 0.72rem;
			padding: 0.35rem 0.75rem;
		}
	}

	@media (max-width: 560px) {
		:global(.minimal) .segment:not(.format-segment):not(.decade-segment):not(.maturity-segment):not(
				.price-segment
			) {
			grid-template-columns: repeat(2, 1fr);
		}

		:global(.minimal) .segment:not(.format-segment):not(.decade-segment):not(.maturity-segment):not(
				.price-segment
			) .segment-btn:nth-child(2n) {
			border-right: none;
		}

		:global(.minimal) .segment:not(.format-segment):not(.decade-segment):not(.maturity-segment):not(
				.price-segment
			) .segment-btn:nth-child(-n + 2) {
			border-bottom: 1px solid var(--line);
		}

		:global(.minimal) .price-segment {
			grid-template-columns: repeat(3, 1fr);
		}

		:global(.minimal) .price-segment .segment-btn {
			border-right: 1px solid var(--line);
			border-bottom: 1px solid var(--line);
		}

		:global(.minimal) .price-segment .segment-btn:nth-child(3n) {
			border-right: none;
		}

		:global(.minimal) .price-segment .segment-btn:nth-child(n + 4) {
			border-bottom: none;
		}
	}


	:global(.minimal) .decade-segment {
		grid-template-columns: repeat(6, 1fr);
	}
	@media (max-width: 560px) {
		:global(.minimal) .decade-segment {
			grid-template-columns: repeat(3, 1fr);
		}

		:global(.minimal) .decade-segment .segment-btn {
			border-right: 1px solid var(--line);
			border-bottom: 1px solid var(--line);
		}

		:global(.minimal) .decade-segment .segment-btn:nth-child(3n) {
			border-right: none;
		}

		:global(.minimal) .decade-segment .segment-btn:nth-child(n + 4) {
			border-bottom: none;
		}
	}


	:global(.minimal) .genre-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 1rem;
		max-height: 8rem;
		overflow-y: auto;
		padding: 0.1rem 0;
		scrollbar-width: thin;
		scrollbar-color: var(--muted) transparent;
	}

	:global(.minimal) .genre-toggle {
		appearance: none;
		border: none;
		cursor: pointer;
		border-radius: 0;
		padding: 0.3rem 0;
		font: inherit;
		font-size: 0.9rem;
		font-weight: 400;
		color: var(--muted);
		background: transparent;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		border-bottom: 1px solid transparent;
	}

	:global(.minimal) .genre-toggle:hover:not(:disabled):not(.active) {
		color: var(--ink);
	}

	:global(.minimal) .genre-toggle.active {
		color: var(--ink);
		font-weight: 600;
		border-bottom-color: var(--accent);
	}

	:global(.minimal) .genre-toggle:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	:global(.minimal) .genre-mark {
		width: 0.7rem;
		height: 0.7rem;
		border: 1px solid var(--muted);
		border-radius: 0;
		box-sizing: border-box;
		flex-shrink: 0;
		background: transparent;
		position: relative;
	}

	:global(.minimal) .genre-toggle.active .genre-mark {
		border-color: var(--accent);
		background: var(--accent);
	}

	:global(.minimal) .genre-toggle.active .genre-mark::after {
		content: '';
		position: absolute;
		left: 0.14rem;
		top: 0.02rem;
		width: 0.16rem;
		height: 0.32rem;
		border: solid #fff;
		border-width: 0 1.5px 1.5px 0;
		transform: rotate(45deg);
	}

	:global(.minimal) .vibe-input {
		width: 100%;
		border-radius: 10px;
		border: 1px solid var(--line);
		background: var(--panel);
		color: var(--ink);
		padding: 0.72rem 0.9rem;
		font: inherit;
		font-size: 0.95rem;
		outline: none;
		box-sizing: border-box;
		resize: none;
		line-height: 1.55;
	}

	:global(.minimal) .vibe-input::placeholder {
		color: var(--muted);
		opacity: 0.7;
	}

	:global(.minimal) .vibe-input:focus {
		border-color: rgba(160, 140, 240, 0.9);
		box-shadow: 0 0 0 1px rgba(140, 120, 220, 0.25);
		outline: none;
	}

	:global(.minimal) .vibe-input:disabled {
		opacity: 0.5;
	}

	:global(.minimal) .cta-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
		margin-top: 0.35rem;
		align-items: stretch;
		align-self: stretch;
	}

	:global(.minimal) .cta {
		appearance: none;
		border: none;
		cursor: pointer;
		border-radius: 8px;
		padding: 0.85rem 1.15rem;
		font: inherit;
		font-weight: 600;
		font-size: 0.9rem;
		letter-spacing: 0.01em;
		color: #0e0e12;
		background: #f3f4f6;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 0;
		flex: 1 1 auto;
		min-width: 8rem;
	}

	:global(.minimal) .cta:hover:not(:disabled) {
		background: #fff;
	}

	:global(.minimal) .cta:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}

	:global(.minimal) .cta-surprise {
		flex: 0 1 auto;
		color: var(--muted);
		background: transparent;
		border: 1px solid var(--line);
	}

	:global(.minimal) .cta-surprise:hover:not(:disabled) {
		color: var(--ink);
		border-color: rgba(160, 140, 240, 0.55);
		background: rgba(255, 255, 255, 0.04);
	}

	:global(.minimal) .lang-select {
		width: 100%;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.03);
		color: var(--ink);
		font: inherit;
		font-size: 0.9rem;
		padding: 0.5rem 0.6rem;
		border-radius: 8px;
		appearance: auto;
	}

	:global(.minimal) .lang-select:focus {
		outline: 1px solid rgba(160, 140, 240, 0.55);
		outline-offset: 1px;
	}

	:global(.minimal) .spinner {
		width: 0.85rem;
		height: 0.85rem;
		border-radius: 50%;
		border: 2px solid rgba(14, 14, 18, 0.25);
		border-top-color: #0e0e12;
		animation: spin 0.7s linear infinite;
	}

	:global(.minimal) .err {
		margin: 1rem 0 0;
		color: #f87171;
		font-size: 0.85rem;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.desktop) .spinner,
		:global(.minimal) .spinner {
			animation: none;
		}
	}
</style>
