<script lang="ts">
	import LandingPageView from '$lib/components/landing/LandingPageView.svelte';

	let { data } = $props();
</script>

<LandingPageView page={data.page} appHref={data.appHref} related={data.related} />
