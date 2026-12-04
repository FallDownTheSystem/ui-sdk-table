import { mount } from '@ui-sdk/core/testing'
import { expect, test } from 'vite-plus/test'
import {
	callerAttrs,
	headerProps,
	structureSnapshot,
	tableLayout,
	tableOwnedAttrs,
	type DataLayoutRow,
	type GroupLayoutRow,
	type HeaderLayoutCell,
} from './render'
import { table } from './table'

declare global {
	interface ImportMeta {
		glob(
			pattern: string | string[],
			options: { query: '?raw'; import: 'default'; eager: true },
		): Record<string, string>
	}
}

// The files that write the attributes of the parts.
const sources = import.meta.glob(
	['./table.ts', './behaviors/*.ts', './sheet/*.ts', '!./**/*.test.ts'],
	{
		query: '?raw',
		import: 'default',
		eager: true,
	},
)

// They name a cell and say nothing of its state, so a caller can set them.
// `aria-colspan` is the table's only on a cell that the column window cuts.
const CALLER_NAMES = new Set(['aria-label', 'aria-hidden', 'aria-colspan'])

test('every aria and data attribute that the table writes is guarded from the attributes of a caller', () => {
	const written = new Set<string>()
	for (const text of Object.values(sources)) {
		for (const match of text.matchAll(/'((?:aria|data)-[a-z-]+)'/g)) written.add(match[1]!)
	}
	expect(written.size).toBeGreaterThan(40)
	const open = [...written].filter((name) => !tableOwnedAttrs.has(name) && !CALLER_NAMES.has(name))
	expect(open).toEqual([])
})

test('callerAttrs drops what the table owns, in any case, and keeps the rest as it is', () => {
	const mine = { class: 'x', title: 'y' }
	expect(callerAttrs(mine)).toBe(mine)
	expect(
		callerAttrs({
			class: 'x',
			'data-Formula-Error': '#REF!',
			'aria-selected': 'true',
			'aria-label': 'Z',
		}),
	).toEqual({
		class: 'x',
		'aria-label': 'Z',
	})
	expect(callerAttrs({ 'aria-colspan': '2' })).toEqual({ 'aria-colspan': '2' })
	expect(callerAttrs({ class: 'x', 'aria-colspan': '2' }, true)).toEqual({ class: 'x' })
})

type Row = { id: string; team: string; score: number }
const rows: Row[] = [
	{ id: 'a', team: 'red', score: 1 },
	{ id: 'b', team: 'blue', score: 2 },
	{ id: 'c', team: 'red', score: 3 },
]

test('structureSnapshot keeps its array until a key of the structure changes', () => {
	const view = mount(
		table,
		{ rows, columns: [{ id: 'team' }, { id: 'score', sortable: true }], selection: 'multiple' },
		'<root aria-label="Scores"></root>',
	)
	try {
		const snapshot = structureSnapshot({ get: () => view.state })
		const first = snapshot()
		view.api.select('a')
		expect(snapshot()).toBe(first)
		view.api.sortBy('score')
		expect(snapshot()).not.toBe(first)
	} finally {
		view.unmount()
	}
})

test('the layout places the letters, the header, group rows with their totals, and the footer in one grid', () => {
	const view = mount(
		table,
		{
			rows,
			columns: [
				{ id: 'team' },
				{ id: 'name', header: 'Name', value: (row: unknown) => (row as Row).id },
				{ id: 'score', aggregate: 'sum' },
			],
			defaultGroupBy: ['team'],
			defaultExpanded: ['group/team=red'],
			columnLetters: true,
		},
		'<root aria-label="Scores"></root>',
	)
	try {
		const layout = tableLayout(view.api)
		expect(layout.head.map((row) => [row.kind, row.index])).toEqual([
			['letters', 0],
			['header', 1],
		])
		const body = layout.body
		const group = body[0] as GroupLayoutRow
		expect(group.kind).toBe('group')
		expect(group.index).toBe(2)
		expect(group.position).toBe(0)
		// The label covers the columns up to the first with a total; the total has its own cell.
		expect(
			group.cells.map((cell) => [
				cell.kind,
				cell.col,
				cell.kind === 'group-label' ? cell.colspan : 1,
			]),
		).toEqual([
			['group-label', 0, 2],
			['group-total', 2, 1],
		])
		const data = body.find((row): row is DataLayoutRow => row.kind === 'row')!
		expect(data.cells.map((cell) => cell.value)).toEqual([
			`r|${data.flat.id}|team`,
			`r|${data.flat.id}|name`,
			`r|${data.flat.id}|score`,
		])
		expect(data.cells.every((cell) => cell.row === data.index)).toBe(true)
		const last = body.at(-1) as { index: number }
		expect(layout.foot?.index).toBe(last.index + 1)
		expect(layout.foot?.cells.map((cell) => cell.value)).toEqual(['f|team', 'f|name', 'f|score'])
	} finally {
		view.unmount()
	}
})

test('without rows, the body plans the one row that says so', () => {
	const view = mount(
		table,
		{ rows: [], columns: [{ id: 'a' }, { id: 'b' }] },
		'<root aria-label="Empty"></root>',
	)
	try {
		expect(tableLayout(view.api).body).toMatchObject([
			{ kind: 'empty', index: 1, cells: [{ kind: 'empty', colspan: 2, row: 1 }] },
		])
	} finally {
		view.unmount()
	}
})

test('selectColumnCells and the selectColumn of a header group say that it holds no cells', () => {
	const view = mount(
		table,
		{
			rows,
			columns: [{ id: 'work', columns: [{ id: 'team' }, { id: 'score' }] }],
			cellSelection: true,
		},
		'<root aria-label="Scores"></root>',
	)
	try {
		expect(() => view.api.selectColumnCells('work')).toThrow('"work" is a header group')
		const group = tableLayout(view.api).head[0]!.cells[0] as HeaderLayoutCell
		expect(group.leaf).toBe(false)
		expect(() => headerProps(view.api, group).selectColumn()).toThrow('"work" is a header group')
	} finally {
		view.unmount()
	}
})
