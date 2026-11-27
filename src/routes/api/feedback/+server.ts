import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';
import { SITE } from '$lib/seo';
import { clientIp, hitRateLimit, sanitizeShortText } from '$lib/server/security';

const CATEGORIES = {
	bug: { title: 'Bug report', color: 0xef4444 },
	idea: { title: 'Idea', color: 0x8b7cf7 },
	praise: { title: 'Praise', color: 0x22c55e },
	other: { title: 'Feedback', color: 0x9ca3af }
} as const;
type Category = keyof typeof CATEGORIES;

const WEBHOOK_PREFIXES = [
	'https://discord.com/api/webhooks/',
	'https://discordapp.com/api/webhooks/'
];

// keeps a bad env value from turning this into an open relay
function webhookUrl(): string | null {
	const url = (env.DISCORD_FEEDBACK_WEBHOOK_URL || '').trim();
	if (!url || !WEBHOOK_PREFIXES.some((p) => url.startsWith(p))) return null;
	return url;
}

// same-origin path only, anything else is dropped
function cleanPage(raw: unknown): string {
	const p = sanitizeShortText(raw, 200);
	if (!p.startsWith('/') || p.startsWith('//') || p.includes('\\')) return '';
	return p;
}

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	const hook = webhookUrl();
	if (!hook) return json({ error: 'Feedback is not set up right now.' }, { status: 503 });

	if (hitRateLimit(`feedback:${clientIp(request, getClientAddress)}`, 5, 10 * 60 * 1000)) {
		return json({ error: 'Too many messages, try again in a bit.' }, { status: 429 });
	}

	let body: Record<string, unknown>;
	try {
		const parsed = await request.json();
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('shape');
		body = parsed as Record<string, unknown>;
	} catch {
		return json({ error: 'Invalid request.' }, { status: 400 });
	}

	// honeypot, pretend it worked
	if (typeof body.website === 'string' && body.website.trim()) return json({ ok: true });

	const message = typeof body.message === 'string' ? sanitizeShortText(body.message, 5000) : '';
	if (message.length < 5 || message.length > 1500) {
		return json({ error: 'Message must be 5 to 1500 characters.' }, { status: 400 });
	}
	const category = body.category as Category;
	if (typeof category !== 'string' || !Object.hasOwn(CATEGORIES, category)) {
		return json({ error: 'Pick a category.' }, { status: 400 });
	}
	const contactRaw = typeof body.contact === 'string' ? body.contact.trim() : '';
	if (contactRaw.length > 120) {
		return json({ error: 'Contact must be 120 characters or less.' }, { status: 400 });
	}
	const contact = sanitizeShortText(contactRaw, 120);
	const page = cleanPage(body.page);

	let userName = '';
	try {
		const session = await locals.auth();
		userName = sanitizeShortText(session?.user?.name, 100);
	} catch {
		/* no session is fine */
	}

	const fields: { name: string; value: string; inline?: boolean }[] = [];
	if (contact) fields.push({ name: 'Contact', value: contact.slice(0, 1024), inline: true });
	if (page) fields.push({ name: 'Page', value: page.slice(0, 1024), inline: true });
	if (userName) fields.push({ name: 'User', value: userName.slice(0, 1024), inline: true });
	fields.push({ name: 'Version', value: `v${SITE.version}`, inline: true });

	const cat = CATEGORIES[category];
	const payload = {
		allowed_mentions: { parse: [] },
		embeds: [
			{
				title: cat.title,
				description: message.slice(0, 4096),
				color: cat.color,
				fields,
				timestamp: new Date().toISOString()
			}
		]
	};

	const ctrl = new AbortController();
	const timer = setTimeout(() => ctrl.abort(), 8000);
	try {
		const res = await fetch(hook, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(payload),
			signal: ctrl.signal
		});
		if (!res.ok) {
			console.error(`feedback webhook failed: ${res.status}`);
			return json({ error: 'Could not send feedback right now.' }, { status: 502 });
		}
	} catch (e) {
		console.error(`feedback webhook error: ${e instanceof Error ? e.name : 'unknown'}`);
		return json({ error: 'Could not send feedback right now.' }, { status: 502 });
	} finally {
		clearTimeout(timer);
	}

	return json({ ok: true });
};
