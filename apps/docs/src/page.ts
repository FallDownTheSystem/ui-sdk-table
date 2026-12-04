import { groups, type DocView } from 'virtual:docs'
import { h, type Component } from 'vue'
import { addressOf, markdownAddress, openAddress, tabTitle, testPages, titleOf } from './address'
import { renderFrameworkIds } from './benchmark/render/ids'
import type { SectionId } from './docs/nav'
import { setupFramework } from './docs/setup-framework'

type Page = {
	title: string
	/** The stylesheet of the page. One page has one, so the looks of a page never reach another. */
	styles: () => Promise<unknown>
} & (
	| {
			/** A page of the docs, written in Markdown in `src/docs/pages`. */
			kind: 'doc'
			load: () => Promise<{ default: DocView }>
	  }
	| {
			/** The landing page, the sink page, or a test page: a page that a browser test opens at `test/<id>`. */
			kind: 'landing' | 'sink' | 'test'
			load: () => Promise<{ default: Component }>
	  }
)

type Load = () => Promise<{ default: Component }>

const plain = () => import('./style.css')
const docs = () => import('./docs.css')

// A test page loads when it is asked for, so one page does not carry the code
// of another: the server page imports the file writers, and no other page needs them.
const tests: Record<string, Load> = {
	benchmark: () => import('./pages/BenchmarkPage.vue'),
	columns: () => import('./pages/ColumnsPage.vue'),
	groups: () => import('./pages/GroupsPage.vue'),
	window: () => import('./pages/WindowPage.vue'),
	editing: () => import('./pages/EditingPage.vue'),
	sheet: () => import('./pages/SheetPage.vue'),
	formulas: () => import('./pages/FormulasPage.vue'),
	server: () => import('./pages/ServerPage.vue'),
	more: () => import('./pages/MorePage.vue'),
	wide: () => import('./pages/WidePage.vue'),
	pick: () => import('./pages/PickPage.vue'),
	proofs: () => import('./pages/ProofPage.vue'),
	'formula-proofs': () => import('./pages/FormulaProofPage.vue'),
	...Object.fromEntries(
		renderFrameworkIds.map((framework): [string, Load] => [
			`render-${framework}`,
			async () => {
				const { default: RenderPage } = await import('./pages/RenderPage.vue')
				return { default: () => h(RenderPage, { framework }) }
			},
		]),
	),
}

export const pages: Record<string, Page> = {
	...Object.fromEntries(
		groups.flatMap((group) =>
			group.pages.map((page): [string, Page] => [
				page.id,
				{ kind: 'doc', title: page.title, load: page.load, styles: docs },
			]),
		),
	),
	home: {
		kind: 'landing',
		title: titleOf('home'),
		load: () => import('./landing/LandingPage.vue'),
		styles: () => import('./landing/landing.css'),
	},
	sink: {
		kind: 'sink',
		title: titleOf('sink'),
		load: () => import('./pages/SinkPage.vue'),
		styles: () => import('./sink.css'),
	},
	...Object.fromEntries(
		Object.keys(testPages).map((id): [string, Page] => {
			const load = tests[id]
			if (!load) throw new Error(`The test page "${id}" of address.ts has no component in page.ts.`)
			return [id, { kind: 'test', title: titleOf(id), load, styles: plain }]
		}),
	),
}

// The pages of the docs and the test pages are one record, so an id of the
// docs that a test page has already would hide the page of the docs.
for (const id of groups.flatMap((group) => group.pages.map((page) => page.id))) {
	if (pages[id]?.kind !== 'doc') {
		throw new Error(
			`The docs page "${id}" has the id of a test page. Give it another id in nav.ts.`,
		)
	}
}

// Each HTML file of the build names the way back to the root of the site, so
// one build works at the root of a domain and in a folder of GitHub Pages.
// The dev server and a build with an absolute base have the base instead.
const root = document.querySelector<HTMLMetaElement>('meta[name="site-root"]')?.content
const siteRoot = new URL(root ?? import.meta.env.BASE_URL, location.href).pathname

/** The address of the site as a link that works on every page: the root of the site in front. */
export function siteHref(address: string): string {
	return `${siteRoot}${address}`
}

/** The link of a page of the site by its id. */
export const pageHref = (id: string) => siteHref(addressOf(id))

const opened = openAddress(
	location.pathname.startsWith(siteRoot)
		? location.pathname.slice(siteRoot.length)
		: location.pathname,
	location.search.slice(1),
	location.hash,
	// The framework of the header, so a folder of the frameworks opens the page that its links name.
	setupFramework.value,
)

// The links of the head are relative to the folder of the file that the host
// served, and the address below can have another depth (`docs/guides/index.html`
// becomes `docs/guides`). Each becomes whole first, so it keeps its file.
for (const link of document.head.querySelectorAll<HTMLLinkElement>('link[href]')) {
	link.setAttribute('href', link.href)
}

if (opened) {
	const query = opened.search ? `?${opened.search}` : ''
	const canonical = `${siteHref(opened.address)}${query}${opened.hash}`
	if (canonical !== `${location.pathname}${location.search}${location.hash}`) {
		history.replaceState(history.state, '', canonical)
	}
} else {
	// The dev server and the hosts answer a path that the site does not have with
	// `404.html`, so the app sees one only from a host that serves its HTML for
	// every path. It shows the same page.
	location.replace(siteHref('404.html'))
}

/** The id of the page in view, `''` while the browser leaves for the page of an unknown address. */
export const currentPage = opened?.id ?? ''

// The HTML file of an address has the title, the description and the Markdown
// of its page. A link `?page=<id>` opens a page from the file of another, and
// the dev server has one file for every page.
const doc = groups.flatMap((group) => group.pages).find((page) => page.id === currentPage)
const entry = pages[currentPage]
if (entry) document.title = tabTitle(currentPage, entry.title)
if (doc) {
	document.querySelector('meta[name="description"]')?.setAttribute('content', doc.description)
	const markdown =
		document.querySelector<HTMLLinkElement>('link[rel="alternate"][type="text/markdown"]') ??
		document.head.appendChild(
			Object.assign(document.createElement('link'), { rel: 'alternate', type: 'text/markdown' }),
		)
	markdown.href = siteHref(markdownAddress(doc))
} else {
	document.querySelector('link[rel="alternate"][type="text/markdown"]')?.remove()
}

/** The section of a page of the docs, which picks the sidebar and the link of the header that is current. */
export function sectionOf(id: string): SectionId | undefined {
	return groups.find((group) => group.pages.some((page) => page.id === id))?.section
}

/** The groups of the docs by section, as the sidebar of a section lists them. */
export function menuOf(section: SectionId | undefined) {
	return groups.filter((group) => group.section === section)
}

/** The groups of the section of a page of the docs: its sidebar, and its Previous and Next. */
export const menuFor = (id: string) => menuOf(sectionOf(id))
