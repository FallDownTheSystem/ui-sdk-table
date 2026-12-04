import { mount } from '@ui-sdk/core/testing'
import { describe, expect, test } from 'vite-plus/test'
import {
	tableLayout,
	type DataLayoutRow,
	type DetailLayoutRow,
	type GroupLayoutRow,
	type HeaderLayoutRow,
	type LettersLayoutRow,
	type SpacerLayoutCell,
} from './render'
import type { ColumnDef } from './rows/types'
import { rowNumberColumn } from './sheet/chrome'
import { table, type TableOptions } from './table'

type Row = { id: string; team: string; [key: string]: unknown }

const rows: Row[] = Array.from({ length: 4 }, (_item, index) => ({
	id: `r${index}`,
	team: index % 2 ? 'red' : 'blue',
	...Object.fromEntries(Array.from({ length: 30 }, (_cell, col) => [`c${col}`, index * 100 + col])),
}))

const wide = (count = 30): ColumnDef<Row>[] =>
	Array.from({ length: count }, (_item, col) => ({ id: `c${col}`, header: `Column ${col}` }))

function setup(options: Partial<TableOptions<Row>> = {}, markup = '') {
	return mount(
		table,
		{ rows, columns: wide(), columnWindow: true, ...options } as TableOptions,
		`<root aria-label="Readings">${markup}</root>`,
	)
}

const style = (el: Element | undefined) => (el?.getAttribute('style') ?? '').replaceAll(' ', '')

/** What a row renders: a column id for a cell, `~size` for a spacer. */
const shape = (parts: readonly (SpacerLayoutCell | { kind: string; column?: { id: string } })[]) =>
	parts.map((part) => ('size' in part ? `~${part.size}` : (part.column?.id ?? part.kind)))

describe('column window', () => {
	test('without the option, `parts` is `cells` and `cols` holds a column each', () => {
		const view = setup({ columnWindow: false })
		try {
			const layout = tableLayout(view.api)
			expect(layout.cols.map((col) => col.kind)).toEqual(Array(30).fill('column'))
			for (const row of [...layout.head, ...layout.body]) {
				if (row.kind === 'spacer') continue
				expect(row.parts).toBe(row.cells)
			}
			expect(view.root.hasAttribute('data-column-window')).toBe(false)
			// Without widths, the table has no width of its own.
			expect(view.root.hasAttribute('data-sized')).toBe(false)
		} finally {
			view.unmount()
		}
	})

	test('only the columns near the frame are in the parts, with a spacer for the rest', () => {
		const view = setup()
		try {
			const layout = tableLayout(view.api)
			// Before the page tells where the frame is, it is 800 pixels wide: six
			// columns of 150 pixels and two more on the right.
			const first = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']
			expect(
				shape(layout.cols.map((col) => (col.kind === 'spacer' ? col : { ...col, kind: 'cell' }))),
			).toEqual(['~0', ...first, `~${22 * 150}`])
			const data = layout.body[0] as DataLayoutRow
			expect(shape(data.parts)).toEqual(['~0', ...first, '~3300'])
			// The cells keep their places in the grid, and the grid counts every column.
			expect(
				data.parts
					.filter((part) => part.kind === 'cell')
					.map((cell) => (cell as { col: number }).col),
			).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
			expect(data.cells).toHaveLength(30)
			expect(view.root.getAttribute('aria-colcount')).toBe('30')
			// Every column has a width, so the table has one: 30 columns of 150 pixels.
			expect(view.root.hasAttribute('data-column-window')).toBe(true)
			expect(view.root.hasAttribute('data-sized')).toBe(true)
			expect(style(view.root)).toContain('--table-width:4500px')
			const header = layout.head[0] as HeaderLayoutRow
			// The first spacer of the last header row is where the columns that scroll start.
			expect(header.parts[0]).toMatchObject({ kind: 'spacer', value: 'gap-0', size: 0 })
			expect(data.parts[0]).toMatchObject({ kind: 'spacer', value: 's|r|r0|gap-0' })
		} finally {
			view.unmount()
		}
	})

	test('pinned columns and the columns that lead are always rendered, outside the window', () => {
		const columns: ColumnDef<Row>[] = [
			{ id: 'pick', lead: true, width: 40 },
			...wide(),
			{ id: 'team', header: 'Team', width: 90 },
		]
		const view = setup({ columns, defaultColumnPinning: { start: ['c0'], end: ['team'] } })
		try {
			const data = tableLayout(view.api).body[0] as DataLayoutRow
			// The lead and the pinned column, the window over the columns that scroll, the pinned end.
			expect(shape(data.parts)).toEqual([
				'pick',
				'c0',
				'~0',
				'c1',
				'c2',
				'c3',
				'c4',
				'c5',
				'c6',
				'c7',
				'c8',
				`~${21 * 150}`,
				'team',
			])
			expect(style(view.root)).toContain(`--table-width:${40 + 30 * 150 + 90}px`)
		} finally {
			view.unmount()
		}
	})

	test('the column of the active cell stays rendered far from the frame', () => {
		const view = setup()
		try {
			view.api.grid.focus({ row: 1, col: 20 })
			const data = tableLayout(view.api).body[0] as DataLayoutRow
			expect(shape(data.parts)).toEqual([
				'~0',
				'c0',
				'c1',
				'c2',
				'c3',
				'c4',
				'c5',
				'c6',
				'c7',
				`~${12 * 150}`,
				'c20',
				`~${9 * 150}`,
			])
		} finally {
			view.unmount()
		}
	})

	test('a spacer follows a new width of a column that is not rendered', () => {
		const view = setup()
		try {
			const before = view.state.columnWindow
			view.api.setColumnWidth('c25', 400)
			expect(view.state.columnWindow).not.toBe(before)
			const data = tableLayout(view.api).body[0] as DataLayoutRow
			expect(shape(data.parts).at(-1)).toBe(`~${21 * 150 + 400}`)
		} finally {
			view.unmount()
		}
	})

	test('a cell as wide as the table spans the rendered columns and the spacers', () => {
		const view = setup({ hasDetail: () => true, defaultExpanded: ['r0'] })
		try {
			const detail = tableLayout(view.api).body.find(
				(row): row is DetailLayoutRow => row.kind === 'detail',
			)
			// Eight columns and two spacers.
			expect(detail?.parts[0]).toMatchObject({ colspan: 30, span: 10 })
			expect(detail?.cells[0].span).toBeUndefined()
		} finally {
			view.unmount()
		}
	})

	test('a header group that the window cuts spans the columns that are rendered and the spacer', () => {
		const columns: ColumnDef<Row>[] = [
			...wide(6),
			{ id: 'later', header: 'Later', columns: wide(30).slice(6) },
		]
		const view = setup({ columns })
		try {
			const [groups, leaves] = tableLayout(view.api).head as HeaderLayoutRow[]
			// The group covers columns 6 to 29: two are rendered, and one spacer stands for the rest.
			expect(
				groups?.parts.map((part) => [part.kind, 'span' in part ? part.span : undefined]),
			).toEqual([
				['spacer', undefined],
				['header', undefined],
				['header', undefined],
				['header', undefined],
				['header', undefined],
				['header', undefined],
				['header', undefined],
				['header', 3],
			])
			// A column with no group above it reaches down from the first row, so the last row holds the rest.
			expect(shape(leaves?.parts ?? [])).toEqual(['~0', 'c6', 'c7', '~3300'])
		} finally {
			view.unmount()
		}
	})

	test('a header group that a spacer cuts covers its own columns, and no columns of other groups', () => {
		const days = wide()
		const columns: ColumnDef<Row>[] = [
			...days.slice(0, 6),
			{ id: 'a', header: 'A', columns: days.slice(6, 12) },
			{ id: 'b', header: 'B', columns: days.slice(12, 18) },
			{ id: 'c', header: 'C', columns: days.slice(18, 24) },
			{ id: 'd', header: 'D', columns: days.slice(24) },
		]
		const view = setup({ columns })
		try {
			// Column 20, in group C, stays rendered with the active cell: a gap ends in C and one starts in it.
			view.api.grid.focus({ row: 2, col: 20 })
			const layout = tableLayout(view.api)
			const widths = layout.cols.map((col) => (col.kind === 'spacer' ? col.size : 150))
			const [groups] = layout.head as HeaderLayoutRow[]
			const covered: Record<string, { span: number; width: number }> = {}
			let unit = 0
			for (const part of groups?.parts ?? []) {
				const span = part.kind === 'spacer' ? 1 : (part.span ?? part.colspan ?? 1)
				const width = widths.slice(unit, unit + span).reduce((sum, size) => sum + size, 0)
				if (part.kind === 'header' && !part.leaf) covered[part.column.id] = { span, width }
				unit += span
			}
			expect(unit).toBe(layout.cols.length)
			// A and C are rendered in part; B and D are not, and spacers stand in for them.
			expect(covered).toEqual({ a: { span: 3, width: 900 }, c: { span: 3, width: 900 } })
			expect(shape(groups?.parts ?? []).slice(-3)).toEqual(['~900', 'c', '~900'])
			const data = layout.body[0] as DataLayoutRow
			expect(shape(data.parts).slice(9)).toEqual(['~600', '~900', '~300', 'c20', '~450', '~900'])
		} finally {
			view.unmount()
		}
	})

	test('no spacer has the key of a column, whatever the ids of the columns', () => {
		// A column in view whose id is the key that a spacer had.
		const columns = wide().map((column) =>
			column.id === 'c3' ? { ...column, id: 'spacer|gap-1' } : column,
		)
		const view = setup({ columns })
		try {
			const layout = tableLayout(view.api)
			const keys = [
				layout.cols.map((col) => col.key),
				...[...layout.head, ...layout.body].map((row) =>
					row.kind === 'spacer' ? [] : row.parts.map((part) => part.key),
				),
			]
			expect(layout.cols.some((col) => col.kind === 'spacer')).toBe(true)
			for (const list of keys) expect(new Set(list).size).toBe(list.length)
		} finally {
			view.unmount()
		}
	})

	test('a group row keeps its label and gives the totals in view their own cells', () => {
		const columns: ColumnDef<Row>[] = [
			{ id: 'team', header: 'Team' },
			...wide().map((column) => ({ ...column, aggregate: 'sum' as const })),
		]
		const view = setup({ columns, defaultGroupBy: ['team'] })
		try {
			const group = tableLayout(view.api).body[0] as GroupLayoutRow
			expect(
				group.parts.map((part) =>
					part.kind === 'spacer' ? `~${part.size}` : `${part.kind}:${part.col}`,
				),
			).toEqual([
				'~0',
				'group-label:0',
				'group-total:1',
				'group-total:2',
				'group-total:3',
				'group-total:4',
				'group-total:5',
				'group-total:6',
				'group-total:7',
				'~3450',
			])
		} finally {
			view.unmount()
		}
	})

	test('the row numbers lead the table, and the letters follow the window with their own letters', () => {
		const view = setup({ columns: [rowNumberColumn(), ...wide()], columnLetters: true })
		try {
			view.api.grid.focus({ row: 2, col: 25 })
			const [letters] = tableLayout(view.api).head as [LettersLayoutRow]
			expect(
				letters.parts.map((part) =>
					part.kind === 'spacer' ? `~${part.size}` : (part.letter ?? 'corner'),
				),
			).toEqual(['corner', '~0', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', '~2400', 'Y', '~750'])
			const data = tableLayout(view.api).body[0] as DataLayoutRow
			expect(data.parts[0]).toMatchObject({ kind: 'cell', rowHeader: true, col: 0 })
		} finally {
			view.unmount()
		}
	})

	test('a cell part writes the columns it covers in the markup, and its span in the grid', () => {
		const view = setup(
			{},
			'<body><row value="r0" index="1"><cell value="d|r0" row="1" col="0" colspan="30" span="10">x</cell></row></body>',
		)
		try {
			const cell = view.part('cell', 'd|r0')
			expect(cell?.getAttribute('colspan')).toBe('10')
			expect(cell?.getAttribute('aria-colspan')).toBe('30')
		} finally {
			view.unmount()
		}
	})

	test('a spacer cell is hidden from assistive technology, and a spacer col has its width', () => {
		const view = setup(
			{},
			'<colgroup><col-spacer value="gap-1" size="3300"></col-spacer></colgroup><head><header-row index="0"><cell-spacer value="gap-0" size="0"></cell-spacer></header-row></head>',
		)
		try {
			const spacer = view.part('cell-spacer', 'gap-0')
			expect(spacer?.getAttribute('aria-hidden')).toBe('true')
			expect(spacer?.hasAttribute('data-empty')).toBe(true)
			expect(style(view.part('col-spacer', 'gap-1'))).toContain('--table-column-width:3300px')
		} finally {
			view.unmount()
		}
	})
})
