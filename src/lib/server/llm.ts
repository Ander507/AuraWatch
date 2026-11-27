// ============================================
// one door for every LLM call
// claude first when ANTHROPIC_API_KEY is set, gemini rotator as the safety net.
// no anthropic key = straight to gemini, same as before.
// ============================================

import Anthropic from '@anthropic-ai/sdk';
import { env } from '$env/dynamic/private';
import { callGeminiFlash, howManyKeysWeGot } from '$lib/server/geminiRotator';

const DEFAULT_CLAUDE_MODEL = 'claude-opus-5-5';

// recommend routes still do a bunch of tmdb/igdb lookups after the model answers,
// and gemini needs room to run if claude flakes — so claude gets a short leash.
const CLAUDE_TIMEOUT_MS = 25_000;

// thinking is always on for opus 5.5 and max_tokens caps thinking + answer together,
// so give it headroom on top of whatever the caller sized for the json itself.
const THINKING_HEADROOM_TOKENS = 4096;

// short + static. too small to be worth caching (prompts carry the per-request stuff).
const JSON_SYSTEM_PROMPT =
	'Reply with the raw JSON the user asks for and nothing else. No markdown fences, no commentary before or after it.';

export type LlmOpts = { model?: string; json?: boolean; maxOutputTokens?: number };

export type LlmResult = {
	text: string;
	raw: unknown;
	keyUsed: string;
	model: string;
	finishReason?: string;
	provider: 'claude' | 'gemini';
};

function claudeKey(): string {
	return (env.ANTHROPIC_API_KEY || '').trim();
}

function claudeModel(): string {
	return (env.ANTHROPIC_MODEL || '').trim() || DEFAULT_CLAUDE_MODEL;
}

export function isClaudeConfigured(): boolean {
	return claudeKey().length > 8;
}

export function isGeminiConfigured(): boolean {
	return howManyKeysWeGot() > 0;
}

/** true when at least one provider can answer */
export function hasAnyLlm(): boolean {
	return isClaudeConfigured() || isGeminiConfigured();
}

let cachedClient: Anthropic | null = null;
let cachedClientKey = '';

function getClaudeClient(apiKey: string): Anthropic {
	if (cachedClient && cachedClientKey === apiKey) return cachedClient;
	// maxRetries 0 — gemini is the retry
	cachedClient = new Anthropic({ apiKey, timeout: CLAUDE_TIMEOUT_MS, maxRetries: 0 });
	cachedClientKey = apiKey;
	return cachedClient;
}

/** short reason for logs. never includes the key or the response body */
function describeClaudeError(err: unknown): string {
	if (err instanceof Anthropic.APIConnectionTimeoutError) return 'timeout';
	if (err instanceof Anthropic.APIConnectionError) return 'connection error';
	if (err instanceof Anthropic.AuthenticationError) return 'auth (401)';
	if (err instanceof Anthropic.PermissionDeniedError) return 'permission (403)';
	if (err instanceof Anthropic.RateLimitError) return 'rate limited (429)';
	if (err instanceof Anthropic.BadRequestError) return 'bad request (400)';
	if (err instanceof Anthropic.NotFoundError) return 'model not found (404)';
	if (err instanceof Anthropic.APIError) return `api error ${err.status ?? '?'}`;
	if (err instanceof Error) return err.message.slice(0, 120);
	return 'unknown';
}

async function callClaude(promptText: string, opts?: LlmOpts): Promise<LlmResult> {
	const apiKey = claudeKey();
	const client = getClaudeClient(apiKey);
	const model = claudeModel();

	// gemini knobs → claude:
	//   maxOutputTokens → max_tokens (+ thinking headroom)
	//   json mime       → system prompt nudge; safeParseGeminiJson still repairs the output
	//   thinkingLevel low → effort low (opus 5.5 can't turn thinking off, and defaults to medium)
	//   opts.model is a gemini model path, so it's ignored here
	const msg = await client.messages.create({
		model,
		max_tokens: (opts?.maxOutputTokens ?? 4096) + THINKING_HEADROOM_TOKENS,
		output_config: { effort: 'low' },
		...(opts?.json ? { system: JSON_SYSTEM_PROMPT } : {}),
		messages: [{ role: 'user', content: promptText }]
	});

	if (msg.stop_reason === 'refusal') {
		throw new Error('claude refused');
	}

	const text = msg.content
		.filter((block): block is Anthropic.TextBlock => block.type === 'text')
		.map((block) => block.text)
		.join('');

	if (!text.trim()) {
		throw new Error(`claude returned empty text (stop_reason ${msg.stop_reason ?? 'none'})`);
	}

	if (msg.stop_reason && msg.stop_reason !== 'end_turn') {
		console.warn('claude stop_reason', msg.stop_reason, 'len', text.length);
	}

	return {
		text,
		raw: msg,
		keyUsed: 'anthropic',
		model: msg.model || model,
		finishReason: msg.stop_reason ?? undefined,
		provider: 'claude'
	};
}

/**
 * drop-in for callGeminiFlash — same `.text` / `.raw` / `.model` shape.
 * claude first if keyed, any failure → gemini rotator.
 */
export async function callLlm(promptText: string, opts?: LlmOpts): Promise<LlmResult> {
	if (isClaudeConfigured()) {
		try {
			return await callClaude(promptText, opts);
		} catch (err) {
			const why = describeClaudeError(err);
			if (!isGeminiConfigured()) {
				console.error('claude call failed, no gemini keys to fall back on:', why);
				throw new Error(`claude call failed (${why})`);
			}
			console.error('claude call failed, falling back to gemini:', why);
		}
	}

	const gemini = await callGeminiFlash(promptText, opts);
	return { ...gemini, provider: 'gemini' };
}
