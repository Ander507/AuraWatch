import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';
import { LANDING_PAGES, getLandingPage } from '$lib/landing/pages';
import { landingPageData } from '$lib/landing/seo';

export const prerender = true;

export const entries: EntryGenerator = () =>
	LANDING_PAGES.filter((p) => p.kind === 'vibe').map((p) => ({ slug: p.slug }));

export const load: PageServerLoad = ({ params }) => {
	const page = getLandingPage('vibe', params.slug);
	if (!page) error(404, 'Not found');
	return landingPageData(page);
};
