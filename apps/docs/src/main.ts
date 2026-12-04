import { createApp } from 'vue'
import App from './App.vue'
import { currentPage, pages } from './page'
import { readColorScheme } from './docs/color-scheme'

// The page and its stylesheet are there before the app mounts, so the first render shows it as it is.
async function props(entry: (typeof pages)[string]) {
	const styles = entry.styles()
	if (entry.kind === 'doc' || entry.kind === 'landing') {
		document.documentElement.dataset.colorScheme = readColorScheme()
	}
	if (entry.kind === 'doc') {
		const [page] = await Promise.all([entry.load(), styles])
		return { doc: page.default }
	}
	const [page] = await Promise.all([entry.load(), styles])
	return { page: page.default }
}

// Without a page, the browser is on its way to the page of an unknown address.
const entry = pages[currentPage]
if (entry) createApp(App, await props(entry)).mount('#app')
