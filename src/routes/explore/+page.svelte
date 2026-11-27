<script lang="ts">
	import ExploreIndex from '$lib/components/landing/ExploreIndex.svelte';

	let { data } = $props();
</script>

<ExploreIndex groups={data.groups} />
