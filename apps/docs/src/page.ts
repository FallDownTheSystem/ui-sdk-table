import { groups, type DocView } from 'virtual:docs'
import { h, type Component } from 'vue'
import { addressOf, oldPageAddress, pageAt, testPages } from './address'
import { renderFrameworkIds } from './benchmark/render/ids'
import { sections, groups as navGroups, type SectionId } from './docs/nav'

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
		title: 'UI SDK Table',
		load: () => import('./landing/LandingPage.vue'),
		styles: () => import('./landing/landing.css'),
	},
	sink: {
		kind: 'sink',
		title: 'Sink',
		load: () => import('./pages/SinkPage.vue'),
		styles: () => import('./sink.css'),
	},
	...Object.fromEntries(
		Object.entries(testPages).map(([id, { title }]): [string, Page] => {
			const load = tests[id]
			if (!load) throw new Error(`The test page "${id}" of address.ts has no component in page.ts.`)
			return [id, { kind: 'test', title, load, styles: plain }]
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

function open(): { id: string; address: string; search: string; hash: string } {
	const path = location.pathname.startsWith(siteRoot)
		? location.pathname.slice(siteRoot.length)
		: location.pathname
	const old = new URLSearchParams(location.search).get('page')
	// The other parameters keep their text: a test page reads `&bars` as `bars`, not `bars=`.
	const search = location.search
		.slice(1)
		.split('&')
		.filter((part) => part && !part.startsWith('page='))
		.join('&')
	if (old !== null) {
		// An address from before the site had paths: `?page=<id>`.
		const target = oldPageAddress(old)
		if (target) {
			const hash = location.hash || (target.heading ? `#${target.heading}` : '')
			return {
				id: pageAt(target.address)?.id ?? 'introduction',
				address: target.address,
				search,
				hash,
			}
		}
	} else {
		const found = pageAt(path)
		if (found) return { id: found.id, address: found.canonical, search, hash: location.hash }
	}
	// An unknown address opens the introduction.
	return { id: 'introduction', address: addressOf('introduction'), search, hash: location.hash }
}

const opened = open()
const query = opened.search ? `?${opened.search}` : ''
const canonical = `${siteHref(opened.address)}${query}${opened.hash}`
if (canonical !== `${location.pathname}${location.search}${location.hash}`) {
	history.replaceState(history.state, '', canonical)
}

export const currentPage = opened.id

/** The section of a page of the docs, which picks the sidebar and the link of the header that is current. */
export function sectionOf(id: string): SectionId | undefined {
	return navGroups.find((group) => group.pages.includes(id))?.section
}

/** The groups of the docs by section, as the sidebar of a section lists them. */
export function menuOf(section: SectionId | undefined) {
	const titles = new Set(
		navGroups.filter((group) => group.section === section).map((group) => group.title),
	)
	return groups.filter((group) => titles.has(group.title))
}

export { sections }
