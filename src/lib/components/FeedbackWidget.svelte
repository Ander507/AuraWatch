<script lang="ts">
	import { page } from '$app/state';

	const CATS = [
		{ id: 'bug', label: 'Bug' },
		{ id: 'idea', label: 'Idea' },
		{ id: 'praise', label: 'Praise' },
		{ id: 'other', label: 'Other' }
	] as const;
	const MAX = 1500;

	let dlg = $state<HTMLDialogElement>();
	let opener = $state<HTMLButtonElement>();
	let category = $state<string>('idea');
	let message = $state('');
	let contact = $state('');
	let website = $state('');
	let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');
	let errMsg = $state('');

	const tooShort = $derived(message.trim().length < 5);

	function open() {
		if (status === 'sent') status = 'idle';
		dlg?.showModal();
	}

	function close() {
		dlg?.close();
	}

	// native dialog usually restores focus itself, doing it explicitly so it's reliable
	function onClose() {
		opener?.focus();
	}

	function onBackdrop(e: MouseEvent) {
		if (e.target === dlg) close();
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (status === 'sending' || tooShort) return;
		status = 'sending';
		errMsg = '';
		try {
			const res = await fetch('/api/feedback', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					message: message.trim(),
					category,
					contact: contact.trim() || undefined,
					page: page.url.pathname,
					website
				})
			});
			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				errMsg = data?.error || 'Something went wrong.';
				status = 'error';
				return;
			}
			status = 'sent';
			message = '';
			contact = '';
		} catch {
			errMsg = 'Network error, try again.';
			status = 'error';
		}
	}
</script>

<button bind:this={opener} type="button" class="fb-btn" onclick={open} aria-haspopup="dialog">
	Feedback
</button>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dlg}
	class="fb-dialog"
	aria-labelledby="fb-title"
	onclose={onClose}
	onclick={onBackdrop}
>
	<form class="fb-form" onsubmit={submit}>
		<div class="fb-head">
			<h2 id="fb-title">Send feedback</h2>
			<button type="button" class="fb-x" onclick={close} aria-label="Close">&times;</button>
		</div>

		{#if status === 'sent'}
			<p class="fb-note" role="status">Thanks, that landed. It helps a lot.</p>
			<div class="fb-actions">
				<button type="button" class="fb-primary" onclick={close}>Close</button>
			</div>
		{:else}
			<div class="fb-chips" role="radiogroup" aria-label="Category">
				{#each CATS as c (c.id)}
					<button
						type="button"
						role="radio"
						aria-checked={category === c.id}
						class="fb-chip"
						class:on={category === c.id}
						onclick={() => (category = c.id)}>{c.label}</button
					>
				{/each}
			</div>

			<label class="fb-label" for="fb-msg">Message</label>
			<textarea
				id="fb-msg"
				class="fb-input"
				rows="5"
				maxlength={MAX}
				placeholder="What's on your mind?"
				bind:value={message}
				required
			></textarea>
			<div class="fb-count" class:warn={message.length > MAX - 100}>{message.length}/{MAX}</div>

			<label class="fb-label" for="fb-contact">Contact (optional)</label>
			<input
				id="fb-contact"
				class="fb-input"
				type="text"
				maxlength="120"
				placeholder="Email or Discord, if you want a reply"
				bind:value={contact}
			/>

			<!-- honeypot, real people never see or tab to this -->
			<div class="fb-hp" aria-hidden="true">
				<label>
					Website
					<input type="text" name="website" tabindex="-1" autocomplete="off" bind:value={website} />
				</label>
			</div>

			{#if status === 'error'}
				<p class="fb-err" role="alert">{errMsg}</p>
			{/if}

			<div class="fb-actions">
				<button type="button" class="fb-ghost" onclick={close}>Cancel</button>
				<button type="submit" class="fb-primary" disabled={status === 'sending' || tooShort}>
					{status === 'sending' ? 'Sending...' : 'Send'}
				</button>
			</div>
		{/if}
	</form>
</dialog>

<style>
	/* the app-chrome vars are scoped to page shells, so mirroring their values off the attrs on <html> */
	:global(html) {
		--fb-bg: #ffffff;
		--fb-ink: #111111;
		--fb-muted: #666666;
		--fb-line: #111111;
		--fb-soft: #f7f7f7;
		--fb-accent: #ff4c00;
		--fb-on-accent: #ffffff;
	}
	:global(html[data-ui='desktop'][data-desk='dark']) {
		--fb-bg: #080a0e;
		--fb-ink: #e8eaed;
		--fb-muted: #8b929e;
		--fb-line: #2a2f38;
		--fb-soft: #0c0f14;
	}
	:global(html[data-ui='minimal'][data-desk='light']) {
		--fb-bg: #ffffff;
		--fb-ink: #111111;
		--fb-muted: #5c5c66;
		--fb-line: rgba(17, 17, 17, 0.12);
		--fb-soft: #f3f4f6;
		--fb-accent: #6d5ce7;
	}
	:global(html[data-ui='minimal'][data-desk='dark']) {
		--fb-bg: #16161c;
		--fb-ink: #f3f4f6;
		--fb-muted: #9ca3af;
		--fb-line: rgba(255, 255, 255, 0.1);
		--fb-soft: #0e0e12;
		--fb-accent: #8b7cf7;
	}

	.fb-btn {
		position: fixed;
		right: 1rem;
		/* clears the mobile bottom nav plus the safe area */
		bottom: calc(5rem + env(safe-area-inset-bottom));
		z-index: 40;
		padding: 0.45rem 0.8rem;
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--fb-ink);
		background: var(--fb-bg);
		border: 1px solid var(--fb-line);
		border-radius: 999px;
		cursor: pointer;
	}
	@media (min-width: 1024px) {
		.fb-btn {
			bottom: 1rem;
		}
	}
	.fb-btn:hover {
		border-color: var(--fb-accent);
	}
	.fb-btn:focus-visible,
	.fb-chip:focus-visible,
	.fb-primary:focus-visible,
	.fb-ghost:focus-visible,
	.fb-x:focus-visible {
		outline: 2px solid var(--fb-accent);
		outline-offset: 2px;
	}

	.fb-dialog {
		width: min(28rem, calc(100vw - 2rem));
		margin: auto;
		padding: 0;
		color: var(--fb-ink);
		background: var(--fb-bg);
		border: 1px solid var(--fb-line);
		border-radius: 0.75rem;
	}
	.fb-dialog::backdrop {
		background: rgba(0, 0, 0, 0.55);
	}
	.fb-form {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem;
	}
	.fb-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.fb-head h2 {
		font-size: 1rem;
		font-weight: 700;
	}
	.fb-x {
		font-size: 1.5rem;
		line-height: 1;
		color: var(--fb-muted);
		background: none;
		border: 0;
		cursor: pointer;
	}
	.fb-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.fb-chip {
		padding: 0.3rem 0.75rem;
		font-size: 0.75rem;
		color: var(--fb-ink);
		background: var(--fb-soft);
		border: 1px solid var(--fb-line);
		border-radius: 999px;
		cursor: pointer;
	}
	.fb-chip.on {
		color: var(--fb-on-accent);
		background: var(--fb-accent);
		border-color: var(--fb-accent);
	}
	.fb-label {
		margin-top: 0.25rem;
		font-size: 0.75rem;
		color: var(--fb-muted);
	}
	.fb-input {
		width: 100%;
		padding: 0.5rem 0.6rem;
		font: inherit;
		font-size: 0.875rem;
		color: var(--fb-ink);
		background: var(--fb-soft);
		border: 1px solid var(--fb-line);
		border-radius: 0.5rem;
	}
	textarea.fb-input {
		resize: vertical;
		min-height: 6rem;
	}
	.fb-input:focus-visible {
		outline: 2px solid var(--fb-accent);
		outline-offset: 1px;
	}
	.fb-count {
		font-size: 0.7rem;
		text-align: right;
		color: var(--fb-muted);
	}
	.fb-count.warn {
		color: var(--fb-accent);
	}
	.fb-hp {
		position: absolute;
		left: -9999px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
	.fb-err {
		font-size: 0.8rem;
		color: #ef4444;
	}
	.fb-note {
		padding: 0.5rem 0;
		font-size: 0.9rem;
	}
	.fb-actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}
	.fb-primary,
	.fb-ghost {
		padding: 0.45rem 0.9rem;
		font-size: 0.8rem;
		font-weight: 600;
		border-radius: 0.5rem;
		cursor: pointer;
	}
	.fb-primary {
		color: var(--fb-on-accent);
		background: var(--fb-accent);
		border: 1px solid var(--fb-accent);
	}
	.fb-primary:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.fb-ghost {
		color: var(--fb-ink);
		background: transparent;
		border: 1px solid var(--fb-line);
	}
</style>
