<script lang="ts">
	import type { ExploreGroup } from '$lib/landing/seo';
	import LandingShell from './LandingShell.svelte';
	import './landing.css';

	let { groups }: { groups: ExploreGroup[] } = $props();
</script>

<LandingShell label="Explore picks">
	<div class="lp-article">
		<h1>Explore picks</h1>
		<p class="lp-intro">
			Hand-picked lists for the two questions people actually ask: what’s like the thing I just
			finished, and what should I watch given how I feel tonight. Each one links into AuraWatch
			so you can get a pick tuned to you.
		</p>
		<div class="lp-cta">
			<a class="lp-btn" href="/">Skip the lists, get a pick</a>
		</div>

		<div class="lp-groups">
			{#each groups as g (g.label)}
				<section class="lp-group" aria-labelledby={`grp-${g.label.replace(/\W+/g, '-')}`}>
					<h2 id={`grp-${g.label.replace(/\W+/g, '-')}`}>{g.label}</h2>
					<ul>
						{#each g.pages as p (p.path)}
							<li><a href={p.path}>{p.h1}</a></li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</div>
</LandingShell>
