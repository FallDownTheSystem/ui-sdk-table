export type ColorScheme = 'system' | 'light' | 'dark'

const key = 'ui-sdk-table:docs:color-scheme'

export function readColorScheme(): ColorScheme {
	try {
		const saved = localStorage.getItem(key)
		if (saved === 'light' || saved === 'dark') return saved
	} catch {
		// Browsers can deny storage while still supporting system colors.
	}
	return 'system'
}

export function setColorScheme(scheme: ColorScheme) {
	document.documentElement.dataset.colorScheme = scheme
	try {
		localStorage.setItem(key, scheme)
	} catch {
		// The preference still applies to this page.
	}
}
