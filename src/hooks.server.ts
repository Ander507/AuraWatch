import type { Handle } from '@sveltejs/kit';
import { handle as authHandle } from './auth';
import { DISCORD_CALLBACK_PATH } from '$lib/discordAuth';
import { SITE } from '$lib/seo';
import { SESSION_COOKIE, readUserSession } from '$lib/server/discordSession';

// only the real site should show up in search — dev, previews and the vercel.app copy stay out
const INDEXABLE_HOST = new URL(SITE.url).hostname;

function keepOutOfSearch(host: string, response: Response): Response {
	if (host === INDEXABLE_HOST) return response;
	try {
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
	} catch {
		// some responses come back with frozen headers, not worth crashing over
	}
	return response;
}

export const handle: Handle = async (input) => {
	const response = await routeRequest(input);
	return keepOutOfSearch(input.event.url.hostname, response);
};

const routeRequest: Handle = async ({ event, resolve }) => {
	if (event.url.pathname === DISCORD_CALLBACK_PATH) {
		event.locals.auth = () => readUserSession(event.cookies.get(SESSION_COOKIE));
		event.locals.getSession = event.locals.auth;
		return resolve(event);
	}

	return authHandle({
		event,
		resolve: (inner) => {
			const authjsSession = inner.locals.auth;
			inner.locals.auth = async () =>
				(await readUserSession(inner.cookies.get(SESSION_COOKIE))) ?? (await authjsSession());
			inner.locals.getSession = inner.locals.auth;
			return resolve(inner);
		}
	});
};
