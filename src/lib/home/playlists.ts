import type { AuraListItem } from '$lib/auraList';
import type { CloudPlaylistClient } from '$lib/home/types';

export function cloudPlaylistsToAura(
	playlists: Array<{
		id: string;
		slug: string;
		title: string;
		items: Array<{
			id: string;
			title: string;
			coverUrl?: string | null;
			format?: string;
			description?: string | null;
			providers?: AuraListItem['providers'];
		}>;
	}>
): AuraListItem[] {
	const out: AuraListItem[] = [];
	for (const pl of playlists) {
		for (const i of pl.items || []) {
			out.push({
				id: i.id,
				title: i.title,
				cover: i.coverUrl || '',
				mediaType: i.format || undefined,
				kind: 'media',
				pitch: i.description || undefined,
				providers: i.providers,
				listId: pl.id,
				listSlug: pl.slug,
				listTitle: pl.title,
				savedAt: Date.now()
			});
		}
	}
	return out;
}

export function clonePlaylists(list: CloudPlaylistClient[]): CloudPlaylistClient[] {
	return list.map((p) => ({ ...p, items: p.items.map((i) => ({ ...i })) }));
}
