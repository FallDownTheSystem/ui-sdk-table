import { describe, expect, test } from 'vite-plus/test'
import {
	addressOf,
	docAddresses,
	folderAddresses,
	markdownAddress,
	oldPageAddress,
	openAddress,
	pageAt,
	redirectAddresses,
	relativeAddress,
	siteAddresses,
	tabTitle,
	titleOf,
} from './address'
import { groups, movedPages, sections } from './docs/nav'

describe('addresses', () => {
	test('a page of the docs stands in the path of its group, under its section', () => {
		expect(addressOf('introduction')).toBe('docs')
		expect(addressOf('installation')).toBe('docs/installation')
		expect(addressOf('react')).toBe('docs/frameworks/react')
		expect(addressOf('guides')).toBe('docs/guides')
		expect(addressOf('styling')).toBe('docs/guides/styling')
		expect(addressOf('sheet-formulas')).toBe('docs/data-sheet/formulas')
		expect(addressOf('webmcp')).toBe('docs/agents/webmcp')
		expect(addressOf('table-components')).toBe('docs/components')
		expect(addressOf('component-header-row')).toBe('docs/components/header-row')
		expect(addressOf('reference-implementation')).toBe('docs/components/reference-implementation')
		expect(addressOf('behaviors')).toBe('docs/behaviors')
		expect(addressOf('fill-handle')).toBe('docs/behaviors/fill-handle')
		expect(addressOf('api-vue')).toBe('docs/reference/vue')
		expect(addressOf('reference-columns')).toBe('docs/reference/columns')
		const ids = sections.map((section) => section.id)
		for (const group of groups) {
			expect(ids).toContain(group.section)
			for (const id of group.pages) expect(addressOf(id).startsWith(group.path)).toBe(true)
		}
	})

	test('the landing page, the sink and the test pages', () => {
		expect(addressOf('home')).toBe('')
		expect(addressOf('sink')).toBe('sink')
		expect(addressOf('sheet')).toBe('test/sheet')
		expect(addressOf('render-web')).toBe('test/render-web')
		expect(() => addressOf('nothing')).toThrow(/No page "nothing". The pages are home, sink, /)
		expect(titleOf('home')).toBe('UI SDK Table')
		expect(titleOf('sink')).toBe('Sink')
		expect(titleOf('sheet')).toBe('Sheet')
		expect(() => titleOf('styling')).toThrow(/has the title of its Markdown/)
	})

	test('a folder that holds an address', () => {
		const folders = folderAddresses()
		for (const folder of ['docs', 'docs/guides', 'docs/frameworks', 'test'])
			expect(folders.has(folder)).toBe(true)
		expect(folders.has('docs/guides/styling')).toBe(false)
	})

	test('every address is one page, and a path opens the page of its address', () => {
		const all = siteAddresses()
		expect(new Set(all.map(({ address }) => address)).size).toBe(all.length)
		expect(new Set(all.map(({ id }) => id)).size).toBe(all.length)
		expect(all.length).toBe(
			docAddresses.size + 2 + all.filter((item) => item.address.startsWith('test/')).length,
		)
		for (const { address, id } of all) {
			expect(pageAt(address)).toEqual({ id, canonical: address })
			expect(addressOf(id)).toBe(address)
		}
	})

	test('a trailing slash, an index.html and a .html of a host open the canonical address', () => {
		expect(pageAt('docs/guides/')).toEqual({ id: 'guides', canonical: 'docs/guides' })
		expect(pageAt('docs/guides/index.html')).toEqual({ id: 'guides', canonical: 'docs/guides' })
		expect(pageAt('docs/guides/styling.html')).toEqual({
			id: 'styling',
			canonical: 'docs/guides/styling',
		})
		expect(pageAt('index.html')).toEqual({ id: 'home', canonical: '' })
		expect(pageAt('docs/guides/styling/')).toEqual({
			id: 'styling',
			canonical: 'docs/guides/styling',
		})
		expect(pageAt('docs/guides/styling/index.html')).toEqual({
			id: 'styling',
			canonical: 'docs/guides/styling',
		})
		expect(pageAt('docs/nothing')).toBeUndefined()
		expect(pageAt('%E0%A4%A')).toBeUndefined()
	})

	test('the folder of a group without a page of its own opens its first page', () => {
		expect(pageAt('docs/frameworks')).toEqual({ id: 'react', canonical: 'docs/frameworks/react' })
		expect(pageAt('docs/reference/')).toEqual({
			id: 'api-react',
			canonical: 'docs/reference/react',
		})
		expect(redirectAddresses().slice(0, 3)).toEqual([
			{ address: 'docs/frameworks', to: 'docs/frameworks/react', id: 'react' },
			{ address: 'docs/data-sheet', to: 'docs/data-sheet/options', id: 'sheet-options' },
			{ address: 'docs/reference', to: 'docs/reference/react', id: 'api-react' },
		])
	})

	test('the folder of the frameworks and of the reference opens the page of the chosen framework', () => {
		expect(pageAt('docs/frameworks', 'svelte')).toEqual({
			id: 'svelte',
			canonical: 'docs/frameworks/svelte',
		})
		expect(pageAt('docs/reference', 'vue')).toEqual({
			id: 'api-vue',
			canonical: 'docs/reference/vue',
		})
		expect(pageAt('docs/reference', 'auto')).toEqual({
			id: 'api-react',
			canonical: 'docs/reference/react',
		})
		expect(pageAt('docs/data-sheet', 'vue')).toEqual({
			id: 'sheet-options',
			canonical: 'docs/data-sheet/options',
		})
		// A page at its own address is that page, whatever the framework.
		expect(pageAt('docs/frameworks/react', 'vue')?.id).toBe('react')
	})

	test('a path of the package docs without .md opens the page at its address', () => {
		expect(pageAt('docs/styling')).toEqual({ id: 'styling', canonical: 'docs/guides/styling' })
		expect(pageAt('docs/component-root/')).toEqual({
			id: 'component-root',
			canonical: 'docs/components/root',
		})
		expect(pageAt('docs/api-vue')).toEqual({ id: 'api-vue', canonical: 'docs/reference/vue' })
		const flat = redirectAddresses().filter(({ address }) => address.startsWith('docs/'))
		expect(flat).toContainEqual({
			address: 'docs/styling',
			to: 'docs/guides/styling',
			id: 'styling',
		})
		// A flat path that is an address already stays that address.
		expect(flat.map(({ address }) => address)).not.toContain('docs/installation')
		const addresses = new Set(siteAddresses().map(({ address }) => address))
		const redirects = redirectAddresses().map(({ address }) => address)
		expect(redirects.filter((address) => addresses.has(address))).toEqual([])
		expect(new Set(redirects).size).toBe(redirects.length)
		for (const { address, to } of redirectAddresses()) expect(pageAt(address)?.canonical).toBe(to)
	})

	test('a path and a query open a page; a query that names no page stays as it is', () => {
		expect(openAddress('docs/guides/styling', 'page=2', '')).toEqual({
			id: 'styling',
			address: 'docs/guides/styling',
			search: 'page=2',
			hash: '',
		})
		expect(openAddress('', 'page', '')).toEqual({
			id: 'home',
			address: '',
			search: 'page',
			hash: '',
		})
		expect(openAddress('', 'page=nothing&a=1', '#x')).toEqual({
			id: 'home',
			address: '',
			search: 'page=nothing&a=1',
			hash: '#x',
		})
		// The name of the parameter is read decoded; the other parameters keep their text.
		expect(openAddress('', '%70age=rows&q=a%20b+c', '')).toEqual({
			id: 'behaviors',
			address: 'docs/behaviors',
			search: 'q=a%20b+c',
			hash: '#rows',
		})
		expect(openAddress('', 'page=window&frame=page&bars', '')).toEqual({
			id: 'window',
			address: 'test/window',
			search: 'frame=page&bars',
			hash: '',
		})
		expect(openAddress('docs/reference/', '', '', 'solid')).toEqual({
			id: 'api-solid',
			address: 'docs/reference/solid',
			search: '',
			hash: '',
		})
		expect(openAddress('docs/nothing', '', '')).toBeUndefined()
		expect(openAddress('docs/nothing', 'page=export', '')?.address).toBe('docs/guides/export')
	})

	test('the title of the tab', () => {
		expect(tabTitle('home', 'UI SDK Table')).toBe('UI SDK Table')
		expect(tabTitle('styling', 'Styling')).toBe('Styling · ui-sdk-table')
	})

	test('an old link ?page=<id> opens the address of the page, and a moved page its new page', () => {
		expect(oldPageAddress('styling')).toEqual({
			id: 'styling',
			address: 'docs/guides/styling',
			heading: undefined,
		})
		expect(oldPageAddress('sink')).toEqual({ id: 'sink', address: 'sink', heading: undefined })
		expect(oldPageAddress('home')).toEqual({ id: 'home', address: '', heading: undefined })
		expect(oldPageAddress('pick')).toEqual({
			id: 'pick',
			address: 'test/pick',
			heading: undefined,
		})
		expect(oldPageAddress('fill')).toEqual({
			id: 'fill-handle',
			address: 'docs/behaviors/fill-handle',
			heading: undefined,
		})
		expect(oldPageAddress('rows')).toEqual({
			id: 'behaviors',
			address: 'docs/behaviors',
			heading: 'rows',
		})
		expect(oldPageAddress('nothing')).toBeUndefined()
		for (const id of Object.keys(movedPages)) expect(oldPageAddress(id)).toBeDefined()
	})

	test('the Markdown of a page stands beside it', () => {
		expect(markdownAddress({ id: 'introduction', frameworkMarkdown: false })).toBe('docs.md')
		expect(markdownAddress({ id: 'styling', frameworkMarkdown: true }, 'react')).toBe(
			'docs/guides/styling.react.md',
		)
		expect(markdownAddress({ id: 'styling', frameworkMarkdown: true }, 'vue')).toBe(
			'docs/guides/styling.md',
		)
	})

	test('a relative link between two files of the site', () => {
		expect(relativeAddress('docs/guides/styling.md', 'docs/frameworks/react.md')).toBe(
			'../frameworks/react.md',
		)
		expect(relativeAddress('docs/guides.md', 'docs/guides/styling.md')).toBe('./guides/styling.md')
		expect(relativeAddress('docs.md', 'docs/installation.md')).toBe('./docs/installation.md')
		expect(relativeAddress('docs/guides/styling', 'docs/guides/export')).toBe('./export')
		expect(relativeAddress('docs/guides/styling', 'docs/guides')).toBe('../guides')
		expect(relativeAddress('docs/guides/styling', 'docs')).toBe('../../docs')
	})
})
