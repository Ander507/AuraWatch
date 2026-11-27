import type { RequestHandler } from './$types';
import { SITE } from '$lib/seo';
import { LANDING_PAGES, landingPath } from '$lib/landing/pages';

export const GET: RequestHandler = () => {
	const origin = SITE.url.replace(/\/$/, '');
	const urls: { path: string; priority: string }[] = [
		{ path: '/', priority: '1.0' },
		{ path: '/explore', priority: '0.8' },
		{ path: '/room', priority: '0.5' },
		...LANDING_PAGES.map((p) => ({ path: landingPath(p), priority: '0.7' }))
	];

	const body = urls
		.map((u) => `\t<url>\n\t\t<loc>${origin}${u.path}</loc>\n\t\t<priority>${u.priority}</priority>\n\t</url>`)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

	return new Response(xml, {
		headers: {
			'content-type': 'application/xml; charset=utf-8',
			'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
		}
	});
};
