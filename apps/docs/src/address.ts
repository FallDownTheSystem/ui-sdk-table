import { renderFrameworkIds, renderFrameworkTitles } from './benchmark/render/ids.ts'
import {
	frameworkChoices,
	groups,
	markdownFilename,
	movedPages,
	type FrameworkId,
} from './docs/nav.ts'

// The addresses of the site. An address here has no leading slash and no
// root: the same build is served at the root of a domain and in a folder of
// GitHub Pages, so `page.ts` puts the root of the site in front at run time.
// Node reads this file too (the docs plugin, `pnpm docs:write`, the browser
// tests), so it imports only files without dependencies, with their extension.

/** The pages that a browser test opens at `test/<id>`. A `hidden` page is a page of a proof. */
export const testPages: Readonly<Record<string, { title: string; hidden?: boolean }>> = {
	benchmark: { title: 'Rows' },
	columns: { title: 'Columns' },
	groups: { title: 'Groups and filters' },
	window: { title: 'Row window' },
	editing: { title: 'Editing' },
	sheet: { title: 'Sheet' },
	formulas: { title: 'Formulas' },
	server: { title: 'Server' },
	more: { title: 'Load more on scroll', hidden: true },
	wide: { title: 'Column window', hidden: true },
	pick: { title: 'Pick cells', hidden: true },
	proofs: { title: 'Proofs', hidden: true },
	'formula-proofs': { title: 'Formula proofs', hidden: true },
	// The render benchmark: one scene for each adapter, `render-vue` to `render-web`.
	...Object.fromEntries(
		renderFrameworkIds.map((framework) => [
			`render-${framework}`,
			{ title: `Render, ${renderFrameworkTitles[framework]}`, hidden: true },
		]),
	),
}

const docEntries = groups.flatMap((group) =>
	group.pages.map((id): [string, string] => {
		if (id === group.index) return [id, group.path]
		const prefix = group.strip?.find((start) => id.startsWith(start))
		return [id, `${group.path}/${prefix ? id.slice(prefix.length) : id}`]
	}),
)

/** The address of each page of the docs, by its id: `styling` is `docs/guides/styling`. */
export const docAddresses: ReadonlyMap<string, string> = new Map(docEntries)

/** The address of each page of the site by its id: the landing page (`''`), the sink, the pages of the docs and the test pages. */
const addressById = new Map<string, string>([
	['home', ''],
	['sink', 'sink'],
	...docEntries,
	...Object.keys(testPages).map((id): [string, string] => [id, `test/${id}`]),
])

const pageByAddress = new Map([...addressById].map(([id, address]) => [address, id]))

/** The folder of a group without a page of its own opens a page of the group (`folderPage`). */
const groupFolders = new Map(
	groups.flatMap((group) => (pageByAddress.has(group.path) ? [] : [[group.path, group.pages]])),
)

/**
 * The page that the folder of a group opens: in a group with a page for each
 * framework (`docs/frameworks`, `docs/reference`), the page of the framework
 * that a person chose, as the Reference link of the header does; else the
 * first page of the group.
 */
function folderPage(pages: readonly string[], framework?: string): string | undefined {
	const chosen = frameworkChoices.some(({ id }) => id === framework)
		? pages.find((id) => id === framework || id === `api-${framework}`)
		: undefined
	return chosen ?? pages[0]
}

/**
 * The package docs stand at `docs/<id>.md`, and `llms.txt` links them so. The
 * same path without `.md` is a guess at the page that is easy to make, so it
 * opens the page at its address, unless it is an address or a folder already.
 */
const flatPages = new Map(
	docEntries.flatMap(([id]) => {
		const path = `docs/${id}`
		return pageByAddress.has(path) || groupFolders.has(path) ? [] : [[path, id]]
	}),
)

/** The address of a page of the site by its id: a page of the docs, `home`, `sink` or a test page. */
export function addressOf(id: string): string {
	const address = addressById.get(id)
	if (address !== undefined) return address
	throw new Error(`No page "${id}". The pages are ${[...addressById.keys()].join(', ')}.`)
}

/**
 * The title of a page that has no Markdown: the landing page, the sink and a
 * test page. A page of the docs has the heading of its Markdown as its title.
 */
export function titleOf(id: string): string {
	if (id === 'home') return 'UI SDK Table'
	if (id === 'sink') return 'Sink'
	const test = Object.hasOwn(testPages, id) ? testPages[id] : undefined
	if (test) return test.title
	throw new Error(
		`No title for "${id}". A page of the docs has the title of its Markdown; the other pages are home, sink, ${Object.keys(testPages).join(', ')}.`,
	)
}

/** The title of the tab of a page: the name of the site on the landing page, else the title of the page with the name of the site. */
export function tabTitle(id: string, title: string): string {
	return id === 'home' ? title : `${title} · ui-sdk-table`
}

/** Every address of the site that has a page of its own, with the id of the page. */
export function siteAddresses(): readonly { address: string; id: string }[] {
	return [...pageByAddress].map(([address, id]) => ({ address, id }))
}

/**
 * The paths that open another address, with the page they open when no
 * framework was chosen: the folder of a group without a page of its own, and
 * the path of the package docs of a page without `.md` (`docs/styling`).
 */
export function redirectAddresses(): readonly { address: string; to: string; id: string }[] {
	return [
		...[...groupFolders].map(([address, pages]): [string, string | undefined] => [
			address,
			folderPage(pages),
		]),
		...flatPages,
	].flatMap(([address, id]) => (id ? [{ address, to: addressOf(id), id }] : []))
}

/**
 * The folders that hold an address of the site (`docs`, `docs/guides`). A
 * folder that is an address too gets two files, because hosts differ in which
 * one they serve for it.
 */
export function folderAddresses(): ReadonlySet<string> {
	return new Set(
		[...siteAddresses(), ...redirectAddresses()].flatMap(({ address }) => {
			const parts = address.split('/')
			return parts.slice(0, -1).map((_, index) => parts.slice(0, index + 1).join('/'))
		}),
	)
}

/**
 * The page that a path of the site opens, the path without the root of the
 * site. `canonical` is the address that the page has: a trailing slash, an
 * `index.html` or a `.html` that a host shows is not part of it, the folder
 * of a group opens a page of the group (the page of `framework` where the
 * group has one), and a path of the package docs opens its page.
 */
export function pageAt(
	path: string,
	framework?: string,
): { id: string; canonical: string } | undefined {
	let decoded = path
	try {
		decoded = decodeURI(path)
	} catch {
		// A path with a broken escape is no address of the site.
	}
	const address = decoded
		.replace(/(?:^|\/)index\.html$/, '')
		.replace(/\.html$/, '')
		.replace(/\/+$/, '')
	const id = pageByAddress.get(address)
	if (id) return { id, canonical: address }
	const folder = groupFolders.get(address)
	const other = folder ? folderPage(folder, framework) : flatPages.get(address)
	return other ? { id: other, canonical: addressOf(other) } : undefined
}

/**
 * The page that a path and a query open (`search` and `hash` as `location`
 * has them, without `?`), with the address, query and hash that the browser
 * shows for it. Links and bookmarks of the form `?page=<id>` exist outside the
 * site, so a `page` parameter that names a page opens that page, and the other
 * parameters stay with their text: a test page reads `&bars` as `bars`, not
 * `bars=`. A `page` parameter that names no page is a parameter of the page
 * at the path, and the query stays whole. `undefined`: the path is no address.
 */
export function openAddress(
	path: string,
	search: string,
	hash: string,
	framework?: string,
): { id: string; address: string; search: string; hash: string } | undefined {
	const parts = search.split('&').filter(Boolean)
	// The name of a parameter is compared decoded, as `URLSearchParams` reads it.
	const isPage = (part: string) => new URLSearchParams(part).has('page')
	const old = parts.find(isPage)
	const target =
		old === undefined ? undefined : oldPageAddress(new URLSearchParams(old).get('page') ?? '')
	if (target) {
		return {
			id: target.id,
			address: target.address,
			search: parts.filter((part) => !isPage(part)).join('&'),
			hash: hash || (target.heading ? `#${target.heading}` : ''),
		}
	}
	const found = pageAt(path, framework)
	return found && { id: found.id, address: found.canonical, search, hash }
}

/**
 * The address of a link `?page=<id>`. A page that became another page
 * (`movedPages`) opens the new one, with its heading when the link has none.
 */
export function oldPageAddress(
	id: string,
): { id: string; address: string; heading?: string } | undefined {
	const moved = Object.hasOwn(movedPages, id) ? movedPages[id] : undefined
	const [page = '', heading] = (moved ?? id).split('#')
	const address = addressById.get(page)
	return address === undefined ? undefined : { id: page, address, heading }
}

/** The address of the Markdown of a page: the address of the page with `.md`, and the framework for a page that differs by framework. */
export function markdownAddress(
	page: { id: string; frameworkMarkdown: boolean },
	framework: FrameworkId = 'vue',
): string {
	return markdownFilename(page, framework, addressOf(page.id))
}

/** The link from the file at one address to another address, relative, so it works under any root. */
export function relativeAddress(from: string, to: string): string {
	const folder = from.split('/').slice(0, -1)
	const target = to.split('/')
	let shared = 0
	// The last part of the target is a name, also when a folder has that name: `docs` and `docs/`
	// are two addresses.
	while (shared < folder.length && shared < target.length - 1 && folder[shared] === target[shared])
		shared++
	const path = [...folder.slice(shared).map(() => '..'), ...target.slice(shared)].join('/')
	return path.startsWith('.') ? path : `./${path}`
}
