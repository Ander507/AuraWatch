import type { PageServerLoad } from './$types';
import { exploreGroups, exploreSeo } from '$lib/landing/seo';

export const prerender = true;

export const load: PageServerLoad = () => ({
	groups: exploreGroups(),
	seo: exploreSeo()
});
