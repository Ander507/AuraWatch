<!-- Crawlable copy for search engines (kept out of the hero composition) -->
<section class="seo-faq" aria-label="About AuraWatch">
	<h2>Can’t find what to watch tonight?</h2>
	<p>
		AuraWatch is a free vibe-based recommender for people stuck in Netflix decision fatigue. Tell
		it your format, genres, decade, and titles you already like — it returns one strong match with
		posters, trailers or song previews, and where-to-watch or listen links.
	</p>
	<h3>What should I watch if nothing sounds good?</h3>
	<p>
		Add a short note about the mood you want (cozy, western, high-energy), pick a few genres, and
		optionally a show or movie you already love. AuraWatch scores picks against that vibe instead
		of dumping endless rows.
	</p>
	<h3>Movie, TV, anime, song, and game picks</h3>
	<p>
		Use Movies, TV Series, Anime, Songs, or Games mode. Song mode includes listen links for Apple
		Music, Spotify, and YouTube when available. Games mode pulls covers, platforms, and store links
		from IGDB.
	</p>
	<p class="seo-faq-more">
		<a href="/explore">Explore picks</a> — lists of what’s like the titles you love, and
		what to watch for every mood.
	</p>
</section>

<style>
	/* SEO FAQ: readable to crawlers, visually quiet for humans */
	.seo-faq {
		max-width: 40rem;
		margin: 0 auto;
		padding: 2.5rem 1.25rem 3.5rem;
		color: rgba(243, 244, 246, 0.55);
		font-size: 0.92rem;
		line-height: 1.55;
	}

	:global(html[data-desk='light']) .seo-faq {
		color: #4b5563;
	}

	.seo-faq h2,
	.seo-faq h3 {
		color: rgba(243, 244, 246, 0.78);
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.02em;
		margin: 1.25rem 0 0.4rem;
	}

	:global(html[data-desk='light']) .seo-faq h2,
	:global(html[data-desk='light']) .seo-faq h3 {
		color: #1f2937;
	}

	.seo-faq h2 {
		font-size: 1.15rem;
		margin-top: 0;
	}

	.seo-faq p {
		margin: 0 0 0.75rem;
	}

	.seo-faq-more a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.seo-faq-more a:hover {
		color: rgba(243, 244, 246, 0.9);
	}

	:global(html[data-desk='light']) .seo-faq-more a:hover {
		color: #111827;
	}
</style>
