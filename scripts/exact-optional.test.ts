// An app with `exactOptionalPropertyTypes` passes the value of a controlled
// state as it holds it, `undefined` included (`page` has no default). The
// options of the table, of the reference and of each adapter take it. The
// library itself is not built with the flag, so the program checks only the
// app below: an error inside the packages is no error of the app.

import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { expect, test } from 'vite-plus/test'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// The docs app depends on every package, so its imports resolve as an app's.
const app = join(root, 'apps/docs/src/exact-optional-app.ts').replaceAll('\\', '/')

const source = `
import type {
	CellFormat,
	CellFormats,
	CellFormulas,
	CellPick,
	CellRange,
	ColumnAggregates,
	ColumnPinning,
	ColumnVisibility,
	ColumnWidths,
	FilterState,
	PageState,
	PartState,
	RowPinning,
	SortRule,
	TableOptions,
} from '@ui-sdk-table/core'
import type { PartAttrs, TableAttrsProps } from '@ui-sdk-table/core/reference'
import type { TableRoot as AngularRoot } from '@ui-sdk-table/angular'
import type { TableRootProps as ReactProps } from '@ui-sdk-table/react'
import type { TableRootProps as SolidProps } from '@ui-sdk-table/solid'
import type { TableRootProps as SvelteProps } from '@ui-sdk-table/svelte'
import type { TableProps as VueProps } from '@ui-sdk-table/vue'
import type { TableElement } from '@ui-sdk-table/web'

type Row = { id: string }
declare function held<T>(): T | undefined

const controlled = {
	sort: held<readonly SortRule[]>(),
	defaultSort: held<readonly SortRule[]>(),
	filter: held<FilterState>(),
	defaultFilter: held<FilterState>(),
	groupBy: held<readonly string[]>(),
	defaultGroupBy: held<readonly string[]>(),
	page: held<PageState>(),
	defaultPage: held<PageState>(),
	expanded: held<readonly string[]>(),
	defaultExpanded: held<readonly string[]>(),
	selected: held<string[]>(),
	defaultSelected: held<string[]>(),
	columnVisibility: held<ColumnVisibility>(),
	defaultColumnVisibility: held<ColumnVisibility>(),
	columnOrder: held<readonly string[]>(),
	defaultColumnOrder: held<readonly string[]>(),
	columnWidths: held<ColumnWidths>(),
	defaultColumnWidths: held<ColumnWidths>(),
	columnPinning: held<ColumnPinning>(),
	defaultColumnPinning: held<ColumnPinning>(),
	rowPinning: held<RowPinning>(),
	defaultRowPinning: held<RowPinning>(),
	columnAggregates: held<ColumnAggregates>(),
	defaultColumnAggregates: held<ColumnAggregates>(),
	cellFormats: held<CellFormats>(),
	defaultCellFormats: held<CellFormats>(),
	cellFormulas: held<CellFormulas>(),
	defaultCellFormulas: held<CellFormulas>(),
	cellRange: held<CellRange | null>(),
	defaultCellRange: held<CellRange | null>(),
	pickedCells: held<CellPick | null>(),
	defaultPickedCells: held<CellPick | null>(),
	// The count of the rows of a server, which the owner can lack while it loads.
	rowCount: held<number>(),
}

export const core: TableOptions<Row> = controlled
export const react: ReactProps<Row> = controlled
export const solid: SolidProps<Row> = controlled
export const svelte: SvelteProps<Row> = controlled
export const vue: VueProps<Row> = controlled
// An input is a signal, whose value is what a template can bind.
export const angular: {
	[Key in keyof typeof controlled]: ReturnType<AngularRoot<Row>[Key]>
} = controlled

export const attrs: TableAttrsProps<Row> = {
	rowAttrs: held<() => PartAttrs | undefined>(),
	cellAttrs: held<() => PartAttrs | undefined>(),
	sectionAttrs: { head: held<PartAttrs>(), body: held<PartAttrs>(), foot: held<PartAttrs>() },
}

// The state that the Svelte cell part gives its children, as \`cellProps\` takes it.
export const cell: PartState = {
	format: held<CellFormat>(),
	editing: false,
	checking: false,
	error: held<string>(),
	fillHandle: false,
	formula: held<string>(),
}

export function web(element: TableElement<Row>) {
	element.page = controlled.page
	element.cellFormats = controlled.cellFormats
}
`

function check(text: string): string[] {
	const config = ts.getParsedCommandLineOfConfigFile(
		join(root, 'apps/docs/tsconfig.json'),
		{},
		{ ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
	)
	if (!config) throw new Error('apps/docs/tsconfig.json cannot be read.')
	const options = { ...config.options, exactOptionalPropertyTypes: true, noEmit: true }
	const host = ts.createCompilerHost(options)
	const getSourceFile = host.getSourceFile.bind(host)
	host.getSourceFile = (file, ...rest) =>
		file === app
			? ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true)
			: getSourceFile(file, ...rest)
	const fileExists = host.fileExists.bind(host)
	host.fileExists = (file) => file === app || fileExists(file)
	host.readFile = (file) => (file === app ? text : ts.sys.readFile(file))
	const program = ts.createProgram([app], options, host)
	const file = program.getSourceFile(app)
	if (!file) throw new Error('The app is not in the program.')
	return [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)].map(
		(diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
	)
}

// The program reads the sources of every package: more than the default 5 s on a slow machine.
test('the options take a controlled value that may be undefined', { timeout: 60_000 }, () => {
	expect(check(source)).toEqual([])
})

test('the program checks with exactOptionalPropertyTypes', { timeout: 60_000 }, () => {
	// Without the flag, this optional property would take `undefined` too.
	const errors = check(
		`export const value: { a?: string } = { a: undefined as string | undefined }`,
	)
	expect(errors.join('\n')).toMatch(/exactOptionalPropertyTypes/)
})
