// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { beforeAll, expect, test } from 'vite-plus/test'
import { adapterReference } from './adapter-reference.ts'

const packages = fileURLToPath(new URL('../../../../packages/', import.meta.url))
const adapters = ['angular', 'react', 'solid', 'svelte', 'vue', 'web'] as const

// Building the compiler graphs of every adapter can exceed a single test's budget on a busy CI worker.
beforeAll(() => {
	adapterReference('react')
}, 30_000)

// Walk the barrel syntax independently of the generator's type checker, including export *.
function barrel(file: string): string[] {
	const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
	return source.statements.flatMap((s) => {
		if (ts.isExportDeclaration(s)) {
			if (s.exportClause && ts.isNamedExports(s.exportClause))
				return s.exportClause.elements.map((e) => e.name.text)
			if (s.moduleSpecifier && ts.isStringLiteral(s.moduleSpecifier)) {
				const name = s.moduleSpecifier.text
				const target = ts.resolveModuleName(
					name,
					file,
					{ moduleResolution: ts.ModuleResolutionKind.Bundler },
					ts.sys,
				).resolvedModule
				if (!target) throw new Error(`Cannot resolve ${name} in ${dirname(file)}.`)
				return barrel(target.resolvedFileName)
			}
		}
		if (
			!ts.canHaveModifiers(s) ||
			!ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
		)
			return []
		if (ts.isVariableStatement(s))
			return s.declarationList.declarations.map((d) => d.name.getText(source))
		if (
			(ts.isTypeAliasDeclaration(s) ||
				ts.isInterfaceDeclaration(s) ||
				ts.isClassDeclaration(s) ||
				ts.isFunctionDeclaration(s)) &&
			s.name
		)
			return [s.name.text]
		throw new Error(`Unhandled export in ${file}: ${s.getText(source)}`)
	})
}

test.each(adapters)(
	'%s documents exactly the public entries and names in each barrel',
	(adapter) => {
		const page = adapterReference(adapter)
		const folder = join(packages, adapter)
		const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as {
			name: string
			exports: Record<string, string | { types: string; default?: string }>
		}
		const inventory = page.split('## Public entries and exports')[1] ?? ''
		const sections = Array.from(
			inventory.matchAll(/^### (\S+)\n\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm),
			(match) => [match[1], match[2]] as const,
		)
		expect(sections.map(([title]) => title)).toEqual(
			Object.keys(manifest.exports).map((path) => manifest.name + path.slice(1)),
		)
		for (const [entry, target] of Object.entries(manifest.exports)) {
			const body = sections.find(([title]) => title === manifest.name + entry.slice(1))?.[1] ?? ''
			const src = typeof target === 'string' ? target : (target.default ?? target.types)
			const expected = src.endsWith('.js') ? [] : barrel(join(folder, src))
			const actual = Array.from(body.matchAll(/^- `([^`]+)` \((?:value|type)\)$/gm), (m) => m[1])
			expect(actual.toSorted()).toEqual(expected.toSorted())
			expect(body.includes('Side-effect import')).toBe(src.endsWith('.js'))
		}
	},
)

test.each(adapters)(
	'%s describes its own state and content contracts, without inherited HTML trivia',
	(adapter) => {
		const page = adapterReference(adapter)
		expect(page).toMatch(
			/^# (?:Angular|React|Solid|Svelte|Vue|Web Components) API reference\n\n[^\n]+\n/,
		)
		for (const input of ['rows?', 'defaultSort?', 'columnWidths?', 'getRowId?', 'sectionAttrs?'])
			expect(page).toContain('`' + input + '`')
		expect(page).toContain('`group-total-{column id}`: `GroupTotalSlotProps<Row>`')
		expect(page).not.toContain('onPointerCancelCapture')
	},
)

test.each(['react', 'svelte', 'solid', 'angular', 'web'] as const)(
	'%s does not advertise Vue bindings or composables',
	(adapter) => {
		const page = adapterReference(adapter)
		expect(page).not.toMatch(/v-model|update:selected|useEditDraft/)
		expect(page).toContain('`@ui-sdk-table/core/formulas`')
	},
)

test.each([
	['react', '`ReactNode`'],
	['svelte', '`snippets?: TableSnippets<Row>`'],
	['solid', '`JSX.Element`'],
] as const)('%s names the root alias, callback, and native content type', (adapter, content) => {
	const page = adapterReference(adapter)
	expect(page).toContain('`onSelectedChange?`')
	expect(page).toContain('`Table` as an alias for `TableRoot`')
	expect(page).toContain(content)
})

test('Vue documents the instance, models and composables', () => {
	const page = adapterReference('vue')
	expect(page).toContain('`update:selected`')
	expect(page).toContain('`TableInstance<Row>`')
	expect(page).toContain('`useEditDraft` (value)')
})

test('Angular documents the attributes, the outputs and the templates', () => {
	const page = adapterReference('angular')
	expect(page).toContain('`TableRoot` → `<table>`. Attribute: `uiTable`.')
	expect(page).toContain('`TableHeaderCell` → `<th>`. Attribute: `uiTableHeaderCell`.')
	expect(page).toContain('`(sortChange)` (`readonly SortRule[]`)')
	expect(page).toContain('`(beforeSortChange)` (`TableChange<readonly SortRule[]>`)')
	expect(page).toContain('`(cellEdit)` (`TableCellEdit<Row>`)')
	expect(page).toContain('`Table` as an alias for `TableRoot`')
	expect(page).toContain('uiTableSlot="col-name"')
	expect(page).not.toContain('`onSelectedChange?`')
})

test('Web Components document native event detail, renderers and the element API', () => {
	const page = adapterReference('web')
	expect(page).toContain(
		'`sortchange` (`UiDetailedChangeEvent<readonly SortRule[], TableChangeDetails>`)',
	)
	expect(page).not.toContain('`controller?`')
	expect(page).toContain('`renderers`')
})
