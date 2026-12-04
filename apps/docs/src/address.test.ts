import { describe, expect, test } from 'vite-plus/test'
import {
	addressOf,
	docAddresses,
	folderAddresses,
	markdownAddress,
	oldPageAddress,
	pageAt,
	redirectAddresses,
	relativeAddress,
	siteAddresses,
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
		expect(pageAt('docs/nothing')).toBeUndefined()
		expect(pageAt('%E0%A4%A')).toBeUndefined()
	})

	test('the folder of a group without a page of its own opens its first page', () => {
		expect(pageAt('docs/frameworks')).toEqual({ id: 'react', canonical: 'docs/frameworks/react' })
		expect(pageAt('docs/reference/')).toEqual({
			id: 'api-react',
			canonical: 'docs/reference/react',
		})
		expect(redirectAddresses()).toEqual([
			{ address: 'docs/frameworks', to: 'docs/frameworks/react', id: 'react' },
			{ address: 'docs/data-sheet', to: 'docs/data-sheet/options', id: 'sheet-options' },
			{ address: 'docs/reference', to: 'docs/reference/react', id: 'api-react' },
		])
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
