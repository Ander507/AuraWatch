export type UiTheme = 'desktop' | 'minimal';
export type DeskMode = 'light' | 'dark';

export const UI_THEME_KEY = 'aurawatch_ui';
export const DESK_MODE_KEY = 'aurawatch_desk_mode';
// glass is a skin over the minimal layout, so it gets its own key instead of a third theme value
export const GLASS_KEY = 'aurawatch_glass';

// one shared theme blob so /list/[slug] and the home page don't drift
export const ui = $state({
	theme: 'desktop' as UiTheme,
	deskMode: 'light' as DeskMode,
	glass: false
});

export function themeBackground(
	theme: UiTheme = ui.theme,
	deskMode: DeskMode = ui.deskMode,
	glass: boolean = ui.glass
) {
	if (glass) return deskMode === 'light' ? '#e8eef4' : '#060a17';
	if (theme === 'minimal') return deskMode === 'light' ? '#f3f4f6' : '#0E0E12';
	return deskMode === 'dark' ? '#0b0d11' : '#7b8a9d';
}

export function applyThemeToDocument(
	theme: UiTheme = ui.theme,
	deskMode: DeskMode = ui.deskMode,
	glass: boolean = ui.glass
) {
	if (typeof document === 'undefined') return;
	const root = document.documentElement;
	root.dataset.ui = theme;
	root.dataset.desk = deskMode;
	root.dataset.glass = glass ? 'on' : 'off';
	root.style.colorScheme = deskMode === 'dark' ? 'dark' : 'light';
	const bg = themeBackground(theme, deskMode, glass);
	root.style.background = bg;
	// the aurora sits behind body, so body has to stay see-through in glass
	document.body.style.background = glass ? 'transparent' : bg;
	document.body.style.color = deskMode === 'dark' ? (glass ? '#eaf1f8' : '#f3f4f6') : glass ? '#0c1524' : '#111111';
	const meta = document.querySelector('meta[name="theme-color"]');
	if (meta) meta.setAttribute('content', bg);
}

function store(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		/* shrug */
	}
}

export function setUiTheme(theme: UiTheme) {
	ui.theme = theme;
	ui.glass = false;
	store(UI_THEME_KEY, theme);
	store(GLASS_KEY, 'off');
	applyThemeToDocument();
}

export function setGlass() {
	ui.theme = 'minimal';
	ui.glass = true;
	store(UI_THEME_KEY, 'minimal');
	store(GLASS_KEY, 'on');
	applyThemeToDocument();
}

export function setDeskMode(mode: DeskMode) {
	ui.deskMode = mode;
	store(DESK_MODE_KEY, mode);
	applyThemeToDocument();
}

export function hydrateUiTheme() {
	try {
		const saved = localStorage.getItem(UI_THEME_KEY);
		if (saved === 'minimal' || saved === 'desktop') {
			ui.theme = saved;
		}
		const desk = localStorage.getItem(DESK_MODE_KEY);
		if (desk === 'light' || desk === 'dark') {
			ui.deskMode = desk;
		}
		const glass = localStorage.getItem(GLASS_KEY);
		// new visitors land on glass; anyone who already picked a theme keeps it
		ui.glass = glass === 'on' || (glass === null && saved === null);
	} catch {
		ui.glass = true;
	}
	if (ui.glass) ui.theme = 'minimal';
	applyThemeToDocument();
}
