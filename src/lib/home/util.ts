export function portalToBody(node: HTMLElement) {
	document.body.appendChild(node);
	return () => {
		node.remove();
	};
}

export function formatClock(d = new Date()) {
	const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
	const hh = String(d.getHours()).padStart(2, '0');
	const mm = String(d.getMinutes()).padStart(2, '0');
	return `${weekday}, ${hh}:${mm}`;
}
