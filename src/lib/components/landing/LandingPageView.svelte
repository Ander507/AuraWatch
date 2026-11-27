<script lang="ts">
	import type { LandingPage } from '$lib/landing/pages';
	import LandingShell from './LandingShell.svelte';
	import './landing.css';

	type RelatedLink = { path: string; h1: string };

	let {
		page,
		appHref,
		related
	}: { page: LandingPage; appHref: string; related: RelatedLink[] } = $props();

	const exploreHref = '/explore';

	let ctaLabel = $derived(
		page.kind === 'like' && page.source
			? `Get a pick like ${page.source.title}`
			: 'Get a pick for this mood'
	);
	let ctaNote = $derived(
		page.kind === 'like' && page.source
			? `Opens AuraWatch with ${page.source.title} already filled in.`
			: 'Opens AuraWatch with this mood already filled in.'
	);
	let kindLabel = $derived(page.kind === 'like' ? 'Picks like your favorites' : 'Picks by mood');
</script>

<LandingShell label={page.h1}>
	<article class="lp-article">
		<nav class="lp-crumbs" aria-label="Breadcrumb">
			<a href={exploreHref}>Explore</a>
			<span aria-hidden="true">/</span>
			<span>{kindLabel}</span>
		</nav>

		<h1>{page.h1}</h1>
		<p class="lp-intro">{page.intro}</p>

		<div class="lp-cta">
			<a class="lp-btn" href={appHref} data-sveltekit-preload-data="hover">{ctaLabel}</a>
			<p class="lp-cta-note">{ctaNote}</p>
		</div>

		<section aria-labelledby="lp-picks-h">
			<h2 id="lp-picks-h" class="lp-h2">{page.picks.length} picks</h2>
			<ol class="lp-picks">
				{#each page.picks as p (p.title)}
					<li class="lp-pick">
						<article>
							<h3 class="lp-pick-title">
								{p.title}
								<span class="lp-year">({p.year})</span>
							</h3>
							<p class="lp-format">{p.format}</p>
							<p class="lp-why">{p.why}</p>
						</article>
					</li>
				{/each}
			</ol>
		</section>

		<div class="lp-cta lp-cta-end">
			<p class="lp-cta-lead">Want a pick tuned to you instead of a list?</p>
			<a class="lp-btn" href={appHref} data-sveltekit-preload-data="hover">{ctaLabel}</a>
		</div>

		<section aria-labelledby="lp-faq-h">
			<h2 id="lp-faq-h" class="lp-h2">Questions</h2>
			{#each page.faq as f (f.q)}
				<div class="lp-faq">
					<h3>{f.q}</h3>
					<p>{f.a}</p>
				</div>
			{/each}
		</section>

		{#if related.length}
			<section aria-labelledby="lp-more-h">
				<h2 id="lp-more-h" class="lp-h2">More like this</h2>
				<ul class="lp-related">
					{#each related as r (r.path)}
						<li><a href={r.path}>{r.h1}</a></li>
					{/each}
					<li><a class="lp-related-all" href={exploreHref}>All lists</a></li>
				</ul>
			</section>
		{/if}
	</article>
</LandingShell>
