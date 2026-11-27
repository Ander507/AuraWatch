<script lang="ts">
	import './layout.css';
	import '$lib/styles/glass.css';
	import { onMount } from 'svelte';
	import { dev } from '$app/environment';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { page } from '$app/state';
	import { SITE, seoJsonLd } from '$lib/seo';
	import { hydrateUiTheme } from '$lib/uiTheme.svelte';
	import FeedbackWidget from '$lib/components/FeedbackWidget.svelte';

	injectAnalytics({ mode: dev ? 'development' : 'production' });

	let { children } = $props();

	const siteJsonLd = seoJsonLd();

	// pages can hand us their own seo block via load data, otherwise we fall back to the site defaults
	type PageSeo = { title?: string; description?: string; canonicalPath?: string; jsonLd?: unknown };
	let seo = $derived((page.data?.seo ?? {}) as PageSeo);
	let seoTitle = $derived(seo.title || SITE.title);
	let seoDescription = $derived(seo.description || SITE.description);
	// every page points at itself, not at the homepage
	let canonical = $derived(SITE.url + (seo.canonicalPath || page.url.pathname));
	let jsonLd = $derived(seo.jsonLd ?? siteJsonLd);

	onMount(() => {
		hydrateUiTheme();
	});
</script>

<svelte:head>
	<title>{seoTitle}</title>
	<meta name="description" content={seoDescription} />
	<meta name="keywords" content={SITE.keywords} />
	<meta name="author" content="AuraWatch" />
	<meta name="robots" content="index, follow, max-image-preview:large" />
	<meta name="googlebot" content="index, follow" />
	<meta
		name="google-site-verification"
		content="xsUD-hMJpuROysPiXFy9UytXpXlyX66gkDON_xda4AE"
	/>
	<link rel="canonical" href={canonical} />

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE.name} />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={seoTitle} />
	<meta property="og:description" content={seoDescription} />
	<meta property="og:locale" content="en_US" />

	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={seoTitle} />
	<meta name="twitter:description" content={seoDescription} />

	<meta name="application-name" content={SITE.name} />
	<meta name="apple-mobile-web-app-title" content={SITE.name} />

	{@html `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`}
</svelte:head>

<!-- making sure the outermost shell can't stretch past the phone and leave that black void -->
<div class="flex min-h-dvh w-full max-w-full flex-col overflow-x-hidden">
	<div class="flex min-h-0 flex-1 flex-col">
		{@render children()}
	</div>
	<!-- dropping the legally required amazon disclaimer in the footer so our affiliate account doesn't get nuked -->
	<!-- keeping the text small and muted so it doesn't ruin the brutalist aesthetic -->
	<footer class="w-full p-4 text-center text-xs text-gray-500 max-lg:pb-24 dark:text-zinc-500">
		<!-- making sure it sits above the mobile bottom nav so it's actually visible -->
		AuraWatch v{SITE.version} · AuraWatch is a free service. 'Buy on Amazon' links are affiliate
		links. As an Amazon Associate, we earn from qualifying purchases.
	</footer>
</div>

<FeedbackWidget />
