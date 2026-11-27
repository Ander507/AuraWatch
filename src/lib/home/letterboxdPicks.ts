export function letterboxdYearFrom(title: string, seasonInfo?: string | null, yearHint?: string | null): string | undefined {
	const hint = (yearHint || '').trim();
	if (/^\d{4}$/.test(hint)) return hint;
	const si = (seasonInfo || '').trim();
	if (/^\d{4}$/.test(si)) return si;
	const m = title.match(/\((\d{4})\)\s*$/);
	return m ? m[1] : undefined;
}

export function isLetterboxdMediaKind(kind?: string, mediaType?: string): boolean {
	if (
		kind === 'song' ||
		kind === 'game' ||
		kind === 'book' ||
		kind === 'boardgame' ||
		kind === 'roblox' ||
		kind === 'snack' ||
		kind === 'vibe'
	)
		return false;
	const mt = (mediaType || '').toLowerCase();
	if (
		mt === 'song' ||
		mt === 'game' ||
		mt === 'book' ||
		mt === 'manga' ||
		mt === 'board game' ||
		mt === 'roblox' ||
		mt === 'vibe package'
	)
		return false;
	// media / movie / tv / anime — anything watchable enough for letterboxd
	return true;
}
