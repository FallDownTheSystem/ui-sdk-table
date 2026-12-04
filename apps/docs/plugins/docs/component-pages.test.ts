// @vitest-environment node
import { expect, test } from 'vite-plus/test'
import { componentIds, frameworkChoices } from '../../src/docs/nav.ts'
import { readDocs } from './source.ts'
import { installedDocs } from './files.ts'

const docs = readDocs()
const packages = installedDocs(docs)
const overview = docs.pages.find((page) => page.id === 'table-components')

test('the components overview links every native part', () => {
	for (const id of componentIds) expect(overview?.source).toContain(`](./${id}.md)`)
})

for (const { adapter, id: framework } of frameworkChoices) {
	test(`${adapter} ships a usable local manual for every part`, () => {
		const files = packages.get(adapter)
		for (const id of componentIds) {
			const md = files?.get(`${id}.md`)
			expect(md).toMatch(/^# Table\w+/)
			expect(md).toContain(`@ui-sdk-table/${adapter}`)
			expect(md).toContain(`](./api-${framework}.md)`)
			expect(md).not.toContain('<AdapterReference')
			expect(md).not.toContain('<!-- framework:')
		}
	})
}
