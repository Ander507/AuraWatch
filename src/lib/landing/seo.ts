import { SITE } from '$lib/seo';
import {
	LANDING_PAGES,
	landingAppHref,
	landingPath,
	relatedLandingPages,
	type LandingPage,
	type LikeMedium,
	type PickFormat
} from './pages';

// shape the root layout reads from page.data.seo
export type LandingSeo = {
	title: string;
	description: string;
	canonicalPath: string;
	jsonLd: Record<string, unknown>;
};

const SCHEMA_TYPE: Record<PickFormat, string> = {
	Movie: 'Movie',
	'Anime film': 'Movie',
	'TV series': 'TVSeries',
	'Anime series': 'TVSeries',
	Game: 'VideoGame'
};

function origin() {
	return SITE.url.replace(/\/$/, '');
}

export function landingSeo(page: LandingPage): LandingSeo {
	const path = landingPath(page);
	const url = `${origin()}${path}`;
	return {
		title: page.metaTitle,
		description: page.metaDescription,
		canonicalPath: path,
		jsonLd: {
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'ItemList',
					'@id': `${url}#picks`,
					name: page.h1,
					url,
					numberOfItems: page.picks.length,
					itemListOrder: 'https://schema.org/ItemListOrderAscending',
					itemListElement: page.picks.map((p, i) => ({
						'@type': 'ListItem',
						position: i + 1,
						item: {
							'@type': SCHEMA_TYPE[p.format],
							name: p.title,
							datePublished: String(p.year),
							description: p.why
						}
					}))
				},
				{
					'@type': 'FAQPage',
					'@id': `${url}#faq`,
					mainEntity: page.faq.map((f) => ({
						'@type': 'Question',
						name: f.q,
						acceptedAnswer: { '@type': 'Answer', text: f.a }
					}))
				}
			]
		}
	};
}

// what the page components need; plain data so it survives the load boundary
export function landingPageData(page: LandingPage) {
	return {
		page,
		appHref: landingAppHref(page),
		related: relatedLandingPages(page, 5).map((p) => ({ path: landingPath(p), h1: p.h1 })),
		seo: landingSeo(page)
	};
}

export type ExploreGroup = {
	label: string;
	pages: { path: string; h1: string }[];
};

const LIKE_GROUP_ORDER: LikeMedium[] = ['Movies', 'Shows', 'Anime', 'Games'];

export function exploreGroups(): ExploreGroup[] {
	const slim = (p: LandingPage) => ({ path: landingPath(p), h1: p.h1 });
	const like = LIKE_GROUP_ORDER.map((m) => ({
		label: `${m} like your favorites`,
		pages: LANDING_PAGES.filter((p) => p.kind === 'like' && p.medium === m).map(slim)
	})).filter((g) => g.pages.length);
	const vibes = LANDING_PAGES.filter((p) => p.kind === 'vibe').map(slim);
	return [...like, { label: 'By mood and occasion', pages: vibes }];
}

export function exploreSeo(): LandingSeo {
	const url = `${origin()}/explore`;
	return {
		title: 'Explore Picks by Title or Mood | AuraWatch',
		description:
			'Browse hand-picked lists of movies, shows, anime and games like the ones you love, plus picks for every mood and occasion.',
		canonicalPath: '/explore',
		jsonLd: {
			'@context': 'https://schema.org',
			'@type': 'CollectionPage',
			'@id': `${url}#page`,
			name: 'Explore picks',
			url,
			mainEntity: {
				'@type': 'ItemList',
				numberOfItems: LANDING_PAGES.length,
				itemListElement: LANDING_PAGES.map((p, i) => ({
					'@type': 'ListItem',
					position: i + 1,
					name: p.h1,
					url: `${origin()}${landingPath(p)}`
				}))
			}
		}
	};
}
