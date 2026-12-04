/**
 * What every renderer of the table needs, as data: which rows and cells
 * there are and where they sit in the grid (`tableLayout`), what each slot
 * gets (the `*Props` builders), when the rows and columns changed
 * (`structureSnapshot`), and which attributes belong to the table
 * (`tableOwnedAttrs`). Nothing here renders or holds a subscription: a
 * renderer loops over the plan with its own list, keys its own elements and
 * follows changes with its own reactivity.
 */
import { cellKey } from './edit/cells'
import { editText } from './edit/value'
import { cellValue, toText } from './rows/columns'
import type { FlatRow } from './rows/flatten'
import type { AggregateName, ColumnDef, DataRow, GroupRow } from './rows/types'
import type { CellFormat } from './sheet/formats'
import type { FormulaError } from './formula/errors'
import {
	aggregateName,
	type GroupPathEntry,
	type RowPin,
	type SortDirection,
	type TableApi,
} from './table'

/**
 * The keys of the state after which the plan is made again: those that
 * decide which rows and columns the table has, and `presentation`, since an
 * option that is no state, such as `columnLetters` or `messages`, can add a
 * row or change a text.
 */
export const tableStructureKeys = [
	'revision',
	'presentation',
	'sort',
	'filter',
	'groupBy',
	'page',
	'expanded',
	'columnVisibility',
	'columnOrder',
	'columnPinning',
	'columnDrag',
	'rowPinning',
	'rowWindow',
	'columnWindow',
	'columnAggregates',
] as const
export type TableStructureKey = (typeof tableStructureKeys)[number]

/**
 * A snapshot of the state that decides the rows and the columns. The
 * function gives the same array while each of those keys holds the same
 * value, and a new array after one changed, so it fits `useSyncExternalStore`
 * of React as it is, and any store that compares by identity: a new
 * selection, an active cell or a step of a resize give the same array.
 * Call it from the `subscribe` of the instance.
 */
export function structureSnapshot(instance: {
	get(): { readonly [Key in TableStructureKey]: unknown }
}): () => readonly unknown[] {
	let last: readonly unknown[] | undefined
	return () => {
		const state = instance.get()
		const next = tableStructureKeys.map((key) => state[key])
		if (!last || next.some((value, i) => value !== last![i])) last = next
		return last
	}
}

export type PartAttrs = Record<string, unknown>

/**
 * The names that belong to the table on the elements it renders: the props
 * of the parts, and the attributes that carry its roles and its state. A
 * caller that could set them could show a row as selected that is not, or
 * give two rows one place. `aria-label` and `aria-hidden` stay the caller's:
 * they name a cell, and say nothing of its state. `aria-colspan` is the
 * table's only on a cell that the column window cuts (`callerAttrs` with
 * `cut`): elsewhere the table writes none.
 */
export const tableOwnedAttrs: ReadonlySet<string> = new Set([
	'key',
	'value',
	'index',
	'row',
	'col',
	'colspan',
	'rowspan',
	'header',
	'footer',
	'role',
	'tabindex',
	'aria-busy',
	'aria-colcount',
	'aria-colindex',
	'aria-description',
	'aria-errormessage',
	'aria-expanded',
	'aria-invalid',
	'aria-level',
	'aria-multiselectable',
	'aria-orientation',
	'aria-posinset',
	'aria-readonly',
	'aria-rowcount',
	'aria-rowindex',
	'aria-selected',
	'aria-setsize',
	'aria-sort',
	'aria-valuemax',
	'aria-valuemin',
	'aria-valuenow',
	'aria-valuetext',
	'data-active',
	'data-aggregate',
	'data-align',
	'data-bold',
	'data-cell-selection',
	'data-checking',
	'data-color',
	'data-column',
	'data-column-window',
	'data-corner',
	'data-dragging',
	'data-editable',
	'data-editing',
	'data-empty',
	'data-entry',
	'data-expanded',
	'data-fill',
	'data-fill-edge',
	'data-fill-target',
	'data-filling',
	'data-format',
	'data-formula',
	'data-formula-column',
	'data-formula-error',
	'data-formulas',
	'data-grabbed',
	'data-invalid',
	'data-italic',
	'data-kind',
	'data-lead',
	'data-loading',
	'data-moving',
	'data-pick',
	'data-pick-edge',
	'data-picked',
	'data-pinned',
	'data-pinned-edge',
	'data-range-edge',
	'data-row-header',
	'data-row-window',
	'data-selected',
	'data-sheet',
	'data-sized',
	'data-slot',
	'data-sort-index',
	'data-sorted',
	'data-sticky',
])

/**
 * The attributes of a caller without the names that belong to the table.
 * `cut` is true for a cell that spans columns that the column window leaves
 * out: the table writes its `aria-colspan` there, so the caller's goes too.
 */
export function callerAttrs(attrs: PartAttrs | undefined, cut = false): PartAttrs | undefined {
	if (!attrs) return undefined
	let kept: PartAttrs | undefined
	for (const name in attrs) {
		const lower = name.toLowerCase()
		if (!tableOwnedAttrs.has(lower) && !(cut && lower === 'aria-colspan')) continue
		// Most answers hold a class and nothing of the table's: they pass as they are.
		kept ??= { ...attrs }
		delete kept[name]
	}
	return kept ?? attrs
}

/** What the children of a part get: the state of the row part or of the cell part. */
export type PartState = {
	selected?: boolean | undefined
	expanded?: boolean | undefined
	editing?: boolean | undefined
	checking?: boolean | undefined
	error?: string | undefined
	fillHandle?: boolean | undefined
	format?: CellFormat | undefined
	formula?: string | undefined
}

// ---------------------------------------------------------------------------
// The layout plan
// ---------------------------------------------------------------------------

/**
 * The place of a cell. `key` tells it apart from the other cells of its row,
 * for the list of a renderer. `value`, `row` and `col` are the props of its
 * part: `value` is unique in the table, and `row` and `col` count the grid
 * from 0, with the row of letters and the header rows first.
 */
type CellPlace = { key: string; value: string; row: number; col: number }

/**
 * How many columns of the rendered table a cell that spans covers, when the
 * column window leaves some of its columns out: the `span` prop of its part.
 * `undefined` while it is the same as `colspan`.
 */
type RenderedSpan = { span?: number }

/**
 * A cell that stands in for the cells of a row in a run of columns that the
 * column window does not render: a `cell-spacer` part, `size` pixels wide.
 */
export type SpacerLayoutCell = { kind: 'spacer'; key: string; value: string; size: number }

/** A cell of the row of letters: a `header-cell` part. */
export type LetterLayoutCell<Row = unknown> = CellPlace & {
	kind: 'letter'
	column: ColumnDef<Row>
	/** `undefined` for a column that leads the table. */
	letter: string | undefined
	/** The cell above the row numbers, which selects every cell. */
	corner: boolean
}
/** A header cell: a `header-cell` part with `header`. */
export type HeaderLayoutCell<Row = unknown> = CellPlace &
	RenderedSpan & {
		kind: 'header'
		column: ColumnDef<Row>
		/** False for a header group, which holds columns and no cells. */
		leaf: boolean
		colspan: number
		rowspan: number
		pin: 'start' | 'end' | undefined
	}
/**
 * A cell of a data row: a `cell` part, or a `header-cell` part for a column
 * with `rowHeader`, whose cell holds the number of the row.
 */
export type BodyLayoutCell<Row = unknown> = CellPlace & {
	kind: 'cell'
	column: ColumnDef<Row>
	rowHeader: boolean
}
/** The label cell of a group row: a `cell` part. */
export type GroupLabelLayoutCell<Row = unknown> = CellPlace &
	RenderedSpan & {
		kind: 'group-label'
		colspan: number
		/** The columns that the label covers. */
		covered: readonly ColumnDef<Row>[]
		/**
		 * Whether the totals of the group sit under their columns. Then a total
		 * of a covered column has no cell of its own, and the label says it.
		 */
		totalsInColumns: boolean
	}
/** The cell of a group row under one column, which holds its total: a `cell` part. */
export type GroupTotalLayoutCell<Row = unknown> = CellPlace & {
	kind: 'group-total'
	column: ColumnDef<Row>
}
/** The one cell of a detail row: a `cell` part. */
export type DetailLayoutCell = CellPlace & RenderedSpan & { kind: 'detail'; colspan: number }
/** A total in the footer: a `cell` part. */
export type FootLayoutCell<Row = unknown> = CellPlace & { kind: 'foot'; column: ColumnDef<Row> }
/** The cell of the row that says there are no rows: a `cell` part. */
export type EmptyLayoutCell = CellPlace & RenderedSpan & { kind: 'empty'; colspan: number }

/**
 * One column of the `colgroup`: a `col` part for a column in view, or a
 * `col-spacer` part for a run of columns that the column window does not
 * render, `size` pixels wide.
 */
export type LayoutCol<Row = unknown> =
	| { kind: 'column'; key: string; value: string; column: ColumnDef<Row> }
	| { kind: 'spacer'; key: string; value: string; size: number }

/**
 * The place of a row. `key` tells it apart from the other rows of its
 * section, `index` is the `index` prop of its part: its row in the grid, from 0.
 */
type RowPlace = { key: string; index: number }

/** The row of letters, with the `columnLetters` option: a `header-row` part. */
/**
 * What a row renders, in order. Without the column window, the same array as
 * `cells`. With it, the cells of the columns near the scroll frame and of the
 * columns that are always rendered, with `span` on a cell that spans into
 * columns that are left out, and a spacer cell for each run of columns that
 * is not rendered.
 */
type RowParts<Cell> = { readonly parts: (Cell | SpacerLayoutCell)[] }

export type LettersLayoutRow<Row = unknown> = RowPlace &
	RowParts<LetterLayoutCell<Row>> & {
		kind: 'letters'
		value: string
		cells: LetterLayoutCell<Row>[]
	}
/** A header row: a `header-row` part. */
export type HeaderLayoutRow<Row = unknown> = RowPlace &
	RowParts<HeaderLayoutCell<Row>> & {
		kind: 'header'
		value: string
		/** The place of the row among the header rows, from 0. */
		position: number
		cells: HeaderLayoutCell<Row>[]
	}
type BodyPlace<Row> = RowPlace & {
	value: string
	/** The place of the row among the rows of the body, from 0. */
	position: number
	flat: FlatRow<Row>
}
/** A data row: a `row` part. Its cells are made when they are first read. */
export type DataLayoutRow<Row = unknown> = BodyPlace<Row> &
	RowParts<BodyLayoutCell<Row>> & {
		kind: 'row'
		node: DataRow<Row>
		readonly cells: BodyLayoutCell<Row>[]
	}
/** A group row: a `row` part. Its cells are made when they are first read. */
export type GroupLayoutRow<Row = unknown> = BodyPlace<Row> &
	RowParts<GroupLabelLayoutCell<Row> | GroupTotalLayoutCell<Row>> & {
		kind: 'group'
		group: GroupRow<Row>
		/** The groups from the outermost one down to this group. */
		path: readonly GroupPathEntry<Row>[]
		readonly cells: (GroupLabelLayoutCell<Row> | GroupTotalLayoutCell<Row>)[]
	}
/** The detail row of a data row: a `row` part. */
export type DetailLayoutRow<Row = unknown> = BodyPlace<Row> & {
	kind: 'detail'
	node: DataRow<Row>
	cells: [DetailLayoutCell]
	/** The one cell, with `span` when the column window leaves columns out. */
	parts: [DetailLayoutCell]
}
/** The rows that the row window does not render: a `spacer` part, `size` pixels high. */
export type SpacerLayoutRow = { kind: 'spacer'; key: string; value: string; size: number }
/** The row that says there are no rows, or that they load: a `plain-row` part. */
export type EmptyLayoutRow = RowPlace & {
	kind: 'empty'
	cells: [EmptyLayoutCell]
	/** The one cell, with `span` when the column window leaves columns out. */
	parts: [EmptyLayoutCell]
}
/** The row of column totals: a `plain-row` part with `footer`. */
export type FootLayoutRow<Row = unknown> = RowPlace &
	RowParts<FootLayoutCell<Row>> & {
		kind: 'foot'
		cells: FootLayoutCell<Row>[]
	}

export type BodyLayoutRow<Row = unknown> =
	| DataLayoutRow<Row>
	| GroupLayoutRow<Row>
	| DetailLayoutRow<Row>
	| SpacerLayoutRow
	| EmptyLayoutRow

export type TableLayout<Row = unknown> = {
	/** The columns in view, in order: one `col` part each, keyed and valued by the column id. */
	columns: readonly ColumnDef<Row>[]
	/**
	 * What the `colgroup` renders, in order. Without the column window, a `col`
	 * part for each of `columns`. With it, a `col-spacer` part stands in for
	 * each run of columns that is not rendered, as a spacer cell does in the
	 * `parts` of each row.
	 */
	cols: readonly LayoutCol<Row>[]
	/** The row of letters, when there is one, and the header rows. */
	head: (LettersLayoutRow<Row> | HeaderLayoutRow<Row>)[]
	/**
	 * The rows of the body in order. With a row window: the rows pinned to
	 * the top, the rows near the scroll frame with spacers between, the rows
	 * pinned to the bottom.
	 */
	body: BodyLayoutRow<Row>[]
	/** The footer row, or `undefined` when no column has a total. */
	foot: FootLayoutRow<Row> | undefined
}

/** Gives a row `cells` and `parts` properties that are made when they are first read. */
function lazyCells<T extends object, C>(
	row: T,
	make: () => C[],
	place: (cells: C[]) => (C | SpacerLayoutCell)[],
): T & { readonly cells: C[]; readonly parts: (C | SpacerLayoutCell)[] } {
	let cells: C[] | undefined
	let parts: (C | SpacerLayoutCell)[] | undefined
	const made = () => (cells ??= make())
	Object.defineProperty(row, 'cells', { enumerable: true, get: made })
	return Object.defineProperty(row, 'parts', {
		enumerable: true,
		get: () => (parts ??= place(made())),
	}) as T & { readonly cells: C[]; readonly parts: (C | SpacerLayoutCell)[] }
}

type Unit =
	| { kind: 'column'; col: number }
	/** `key` is the key of the gap, `id` the key of its parts, which no column id meets. */
	| { kind: 'gap'; key: string; id: string; size: number }

/**
 * The start of the keys of the spacers. A cell of a column has the column id
 * as its key, beside the spacers in one list, and a column id can be any
 * text. So the start grows until no column in view has an id that starts
 * with it.
 */
function spacerPrefix(columns: readonly ColumnDef[]): string {
	let prefix = 'spacer|'
	while (columns.some((column) => column.id.startsWith(prefix))) prefix = `~${prefix}`
	return prefix
}

/**
 * The columns of the rendered table with the column window: each column that
 * is rendered, and one spacer for each run of columns that is not.
 */
function columnUnits(
	api: TableApi,
	columns: readonly ColumnDef[],
): { units: Unit[]; unitOf: number[] } | undefined {
	const parts = api.columnParts()
	if (!parts) return undefined
	const prefix = spacerPrefix(columns)
	const units: Unit[] = []
	const unitOf: number[] = []
	for (const part of parts) {
		if (part.kind === 'gap') {
			for (let col = part.from; col < part.to; col++) unitOf[col] = units.length
			units.push({ kind: 'gap', key: part.key, id: `${prefix}${part.key}`, size: part.size })
			continue
		}
		for (let col = part.from; col < part.to; col++) {
			unitOf[col] = units.length
			units.push({ kind: 'column', col })
		}
	}
	return { units, unitOf }
}

/**
 * The cells of one row over the column window: a cell whose columns are all
 * left out is not there, a cell that spans gets the columns of the rendered
 * table that it covers as `span`, and a spacer cell stands in each run of
 * columns that no cell of the row covers. A column that is rendered and that
 * no cell of the row holds is covered by a header cell of a row above it.
 */
function placeCells<Cell extends CellPlace & RenderedSpan & { colspan?: number }>(
	window: { units: Unit[]; unitOf: number[] } | undefined,
	cells: Cell[],
	prefix: string,
	origin = false,
): (Cell | SpacerLayoutCell)[] {
	if (!window) return cells
	const { units, unitOf } = window
	const placed: (Cell | SpacerLayoutCell)[] = []
	let next = 0
	const spacersUpTo = (end: number) => {
		for (; next < end; next++) {
			const unit = units[next]
			if (unit?.kind !== 'gap') continue
			placed.push({
				kind: 'spacer',
				key: unit.id,
				// The first gap of the last header row is where the columns that scroll start.
				value: origin && unit.key === 'gap-0' ? 'gap-0' : `s|${prefix}|${unit.key}`,
				size: unit.size,
			})
		}
	}
	for (const cell of cells) {
		const colspan = cell.colspan ?? 1
		const first = unitOf[cell.col] ?? next
		const last = unitOf[cell.col + colspan - 1] ?? first
		if (first === last && units[first]?.kind === 'gap') continue
		spacersUpTo(first)
		// A gap at the start of a cell can belong to the cell before it, which spans into the same gap.
		const span = last - Math.max(first, next) + 1
		placed.push(span === colspan ? cell : { ...cell, span })
		next = last + 1
	}
	spacersUpTo(units.length)
	return placed
}

/**
 * Which rows and cells the table has now, with the props of their parts: a
 * plain plan that a renderer walks with its own lists. Read it again after
 * the snapshot of `structureSnapshot` changed, or an option changed.
 */
export function tableLayout(api: TableApi): TableLayout {
	const columns = api.columns()
	const rows = api.rows()
	const head = api.headerRowCount()
	// The header rows come after the row of letters in the grid.
	const above = api.letterRowCount()
	const window = columnUnits(api, columns)
	const headers = api.headerRows()
	const place = <Cell extends CellPlace & RenderedSpan & { colspan?: number }>(
		cells: Cell[],
		prefix: string,
		origin = false,
	) => placeCells(window, cells, prefix, origin)
	/** A cell as wide as the table covers every column of the rendered table, spacers too. */
	const whole = <Cell extends RenderedSpan & { colspan: number }>(cell: Cell): [Cell] => {
		const width = window?.units.length ?? cell.colspan
		return [width === cell.colspan ? cell : { ...cell, span: width }]
	}

	const cols: LayoutCol[] = window
		? window.units.map((unit) => {
				if (unit.kind === 'gap') {
					return { kind: 'spacer', key: unit.id, value: unit.key, size: unit.size }
				}
				const column = columns[unit.col] as ColumnDef
				return { kind: 'column', key: column.id, value: column.id, column }
			})
		: columns.map((column) => ({ kind: 'column', key: column.id, value: column.id, column }))

	const headRows: TableLayout['head'] = headers.map((cells, position) => {
		const index = position + above
		const own = cells.map((cell): HeaderLayoutCell => ({
			kind: 'header',
			// The key is the column, so the element stays with its column when the order changes.
			key: cell.key,
			// The prefixes keep a header cell apart from the cell of a row that has the id "header".
			value: `h|${cell.key}`,
			row: cell.row + above,
			col: cell.col,
			colspan: cell.colSpan,
			rowspan: cell.rowSpan,
			column: cell.column,
			leaf: cell.leaf,
			pin: cell.pin,
		}))
		return {
			kind: 'header',
			key: `header-${position}`,
			value: `header-${position}`,
			index,
			position,
			cells: own,
			// The first gap of the last header row is where the columns that scroll start.
			parts: place(own, `header-${position}`, position === headers.length - 1),
		}
	})
	if (above) {
		const letters = columns.map((column, col): LetterLayoutCell => ({
			kind: 'letter',
			key: column.id,
			value: `l|${column.id}`,
			row: 0,
			col,
			column,
			letter: api.letterOf(column.id),
			corner: api.isCorner(col),
		}))
		headRows.unshift({
			kind: 'letters',
			key: 'letters',
			value: 'letters',
			index: 0,
			cells: letters,
			parts: place(letters, 'letters'),
		})
	}

	function bodyRow(flat: FlatRow<unknown>, index: number): BodyLayoutRow {
		// The grid counts the header rows first. A caller counts the rows of the body.
		const at = { key: flat.id, value: flat.id, index, position: index - head, flat }
		if (flat.node.kind === 'group') {
			const group = flat.node
			return lazyCells(
				{ ...at, kind: 'group' as const, group, path: api.groupPath(group) },
				(): (GroupLabelLayoutCell | GroupTotalLayoutCell)[] => {
					// With totals under their columns, the label covers the first columns
					// and each column after them has a cell. Else the label is the row.
					const split = api.groupSpan()
					const span = split ?? columns.length
					const label: GroupLabelLayoutCell = {
						kind: 'group-label',
						key: 'label',
						value: `g|${flat.id}`,
						row: index,
						col: 0,
						colspan: span,
						covered: columns.slice(0, span),
						totalsInColumns: split !== undefined,
					}
					const totals = columns.slice(span).map((column, offset): GroupTotalLayoutCell => ({
						kind: 'group-total',
						key: column.id,
						value: `t|${flat.id}|${column.id}`,
						row: index,
						col: span + offset,
						column,
					}))
					return [label, ...totals]
				},
				(cells) => place(cells, `g|${flat.id}`),
			)
		}
		const node = flat.node
		if (flat.detail) {
			const cell: DetailLayoutCell = {
				kind: 'detail',
				key: 'detail',
				value: `d|${node.id}`,
				row: index,
				col: 0,
				colspan: columns.length,
			}
			return { ...at, kind: 'detail', node, cells: [cell], parts: whole(cell) }
		}
		return lazyCells(
			{ ...at, kind: 'row' as const, node },
			() =>
				columns.map((column, col): BodyLayoutCell => ({
					kind: 'cell',
					key: column.id,
					value: `r|${flat.id}|${column.id}`,
					row: index,
					col,
					column,
					rowHeader: !!column.rowHeader,
				})),
			(cells) => place(cells, `r|${flat.id}`),
		)
	}

	function bodyRows(): BodyLayoutRow[] {
		if (!rows.length) {
			const cell: EmptyLayoutCell = {
				kind: 'empty',
				key: 'empty',
				value: 'empty',
				row: head,
				col: 0,
				colspan: columns.length,
			}
			return [{ kind: 'empty', key: 'empty', index: head, cells: [cell], parts: whole(cell) }]
		}
		const parts = api.windowParts()
		if (!parts) return rows.map((flat, position) => bodyRow(flat, head + position))
		// With a row window, the rows of the list that are not near the scroll
		// frame give way to spacers; the pinned rows are always there.
		const { top, bottom } = api.pinnedRows()
		const list = api.listRows()
		const first = head + top.length
		const planned = top.map((flat, position) => bodyRow(flat, head + position))
		for (const part of parts) {
			if (part.kind === 'gap') {
				planned.push({ kind: 'spacer', key: part.key, value: part.key, size: part.size })
				continue
			}
			for (let position = part.from; position < part.to; position++) {
				const flat = list[position]
				if (flat) planned.push(bodyRow(flat, first + position))
			}
		}
		bottom.forEach((flat, position) => planned.push(bodyRow(flat, first + list.length + position)))
		return planned
	}

	const footIndex = head + Math.max(1, rows.length)
	const totals = columns.map((column, col): FootLayoutCell => ({
		kind: 'foot',
		key: column.id,
		value: `f|${column.id}`,
		row: footIndex,
		col,
		column,
	}))
	return {
		columns,
		cols,
		head: headRows,
		body: bodyRows(),
		foot: api.footerRowCount()
			? { kind: 'foot', key: 'foot', index: footIndex, cells: totals, parts: place(totals, 'foot') }
			: undefined,
	}
}

// ---------------------------------------------------------------------------
// The props of the slots
// ---------------------------------------------------------------------------

export type HeaderSlotProps<Row> = {
	/** The definition of the column. */
	column: ColumnDef<Row>
	/** The header text: `column.header`, or the column id. */
	label: string
	/** False for a header group, which holds columns and no cells. */
	leaf: boolean
	/** The direction of the column in the sort, `'asc'` or `'desc'`, or `undefined` when it does not sort. */
	sort: SortDirection | undefined
	/** The place of the column in the sort, from 1. With several columns in the sort, the first one sorts first. */
	sortIndex: number | undefined
	/** Sorts by the column as a press on the header does. Pass the event: with `multiSort`, its keys decide whether the column joins the sort. */
	toggleSort: (event?: Event) => void
	/** The edge that the column is pinned to, or `undefined`. */
	pin: 'start' | 'end' | undefined
	/**
	 * Selects the cells of the column, for a control in its header. With
	 * Shift in the event, the columns from the active cell to this one. It
	 * throws for a header group and without the `cellSelection` option.
	 */
	selectColumn: (event?: Event) => void
	/** The formula of a computed column, as a person reads it. `undefined` for a column without one. */
	formula: string | undefined
}

export type CellSlotProps<Row> = {
	/** The row object of the data, as the owner passed it. */
	row: Row
	/** The node of the row in the row model: its id, its parent and its children. */
	node: DataRow<Row>
	/** The definition of the column. */
	column: ColumnDef<Row>
	/** The value of the cell: `value` of the column, else the property that `key` names. */
	value: unknown
	/** The value as text, with the format of the cell, else of its column. */
	text: string
	/**
	 * The format that the cell has of its own, from `cellFormats`: the format
	 * of its column with the format of the cell over it. `undefined` when
	 * neither says anything. Its looks are also on the cell as `data-align`,
	 * `data-bold`, `data-italic`, `data-color` and `data-fill`.
	 */
	format: CellFormat | undefined
	/** Whether the row is selected. */
	selected: boolean
	/** Whether the row is open: its child rows or its detail row show. */
	expanded: boolean
	/** Whether the row can open: it has child rows or a detail row. */
	expandable: boolean
	/** Tree and group levels above this row, from 0. */
	level: number
	/** The edge that the row is pinned to. */
	pinned: RowPin | undefined
	/** Selects the row or takes it out of the selection, for a checkbox in the cell. */
	toggleSelected: (event?: Event) => void
	/** Opens or closes the row, for a button in the cell. */
	toggleExpanded: (event?: Event) => void
	/**
	 * With formulas: the formula of the cell as a person reads it, and the
	 * code and the words of an error value. `undefined` for a cell with
	 * neither. The error is also on the cell as `data-formula-error`.
	 */
	formula: { text: string; error?: { code: FormulaError; message: string } } | undefined
}

export type EditorSlotProps<Row> = {
	/** The row object of the data, as the owner passed it. */
	row: Row
	/** The node of the row in the row model: its id, its parent and its children. */
	node: DataRow<Row>
	/** The definition of the column. */
	column: ColumnDef<Row>
	/** The value of the cell now. */
	value: unknown
	/** The value as plain text, without a format: 0.25 for a cell that shows 25 %. `save` takes a value. */
	text: string
	/** Why the last value was refused. */
	error: string | undefined
	/** A check that takes time runs for a saved value. A save does nothing until it answers. */
	checking: boolean
	/**
	 * How the editor was opened. `replace`: the person typed a character on
	 * the cell, which is `typed`, and means to write over the value. `edit`:
	 * Enter, F2, a double press or code opened it, to change the value.
	 */
	mode: 'replace' | 'edit'
	/** The character that opened the editor, or `undefined`. */
	typed: string | undefined
	/**
	 * Saves a value, with the check of the column, and closes the editor. A
	 * value that is refused keeps the editor open, and `error` says why.
	 */
	save: (value: unknown, event?: Event) => void
	/** Closes the editor without a save. Focus goes back to the cell. */
	cancel: () => void
	/** With formulas: the formula of the cell as a person reads it, such as `=C2*D2`. A save of a text that starts with `=` sets a formula. */
	formula: string | undefined
	/** `decimal` when a field of numbers should ask a phone for its number keyboard (`numberKeyboard` of the column), else `undefined`. Put it on the field as `inputmode`. */
	inputMode: 'decimal' | undefined
}

export type RowHeaderSlotProps<Row> = {
	/** The row object of the data, as the owner passed it. */
	row: Row
	/** The node of the row in the row model: its id, its parent and its children. */
	node: DataRow<Row>
	/** The definition of the column with `rowHeader`. */
	column: ColumnDef<Row>
	/** The number of the row, from 1: its place among the rows that the table shows, counted over the pages. */
	number: number
	/**
	 * Selects the cells of the row. With Shift in the event, the rows from
	 * the active cell to this one. A press on the cell does the same; this is
	 * for a control inside it. It throws without the `cellSelection` option.
	 */
	selectRow: (event?: Event) => void
}

export type LetterSlotProps<Row> = {
	/** The definition of the column under the letter. */
	column: ColumnDef<Row>
	/** The letter of the column: its place among the columns in view. `undefined` for a column that leads the table. */
	letter: string | undefined
	/** Whether the cell is the corner, above the row numbers, which selects every cell. */
	corner: boolean
	/**
	 * Selects what a press on the cell selects: the cells of the column, with
	 * Shift in the event from the active cell on, or every cell from the
	 * corner. A press on the cell does the same; this is for a control inside
	 * it. It throws for an empty cell of a column that leads, and without the
	 * `cellSelection` option.
	 */
	selectColumn: (event?: Event) => void
}

export type DetailSlotProps<Row> = {
	/** The row object of the data, as the owner passed it. */
	row: Row
	/** The node of the row in the row model: its id, its parent and its children. */
	node: DataRow<Row>
	/** Closes the detail row. */
	toggleExpanded: (event?: Event) => void
}

export type GroupSlotProps<Row> = {
	/** The group: its id, the column and the value that make it, and its rows. */
	group: GroupRow<Row>
	/** The column that makes the group. */
	column: ColumnDef<Row> | undefined
	/** The value of the group as text, with the format of its column. */
	text: string
	/** Whether the group is open. */
	expanded: boolean
	/** The groups above this one, from 0. */
	level: number
	/** Column totals of the rows in the group. */
	totals: Record<string, unknown>
	/** The totals as text, with the format of their columns, by column id. */
	totalTexts: Record<string, string>
	/**
	 * The groups from the outermost one down to this group, each with its
	 * column, its value and its text: "Europe", then "Finland".
	 */
	path: readonly GroupPathEntry<Row>[]
	/**
	 * The columns that this cell covers. With totals under their columns, a
	 * total of one of these columns has no cell of its own.
	 */
	covered: readonly ColumnDef<Row>[]
	/** Opens or closes the group, for a button in the cell. */
	toggleExpanded: (event?: Event) => void
}

export type GroupTotalSlotProps<Row> = {
	/** The group of the row. */
	group: GroupRow<Row>
	/** The column of the cell. */
	column: ColumnDef<Row>
	/** The total of the column over the rows of the group. `undefined` for a column without an `aggregate`. */
	value: unknown
	/** The total as text, with the format of the column, or an empty text. */
	text: string
	/** The totals of every column that has one, by column id. */
	totals: Record<string, unknown>
	/** The function of the total: one of the built-in names, `custom` for a function of the column, or `undefined` without a total. */
	aggregate: AggregateName | 'custom' | undefined
	/** Whether the group is open. */
	expanded: boolean
	/** The groups above this one, from 0. */
	level: number
	/** The groups from the outermost one down to this group. */
	path: readonly GroupPathEntry<Row>[]
}

export type FootSlotProps<Row> = {
	/** The column of the cell. */
	column: ColumnDef<Row>
	/** The total of the column, or `undefined` for a column without an `aggregate`. */
	value: unknown
	/** The total as text, with the format of the column, or an empty text. */
	text: string
	/** The totals of every column that has one, by column id. */
	totals: Record<string, unknown>
	/** The function of the total: one of the built-in names, `custom` for a function of the column, or `undefined` without a total. */
	aggregate: AggregateName | 'custom' | undefined
	/**
	 * Chooses the function of the total of this column, for a picker in the
	 * footer. `null` takes the total away, and `undefined` gives the column
	 * the `aggregate` of its definition back. The group rows and an export follow.
	 */
	setAggregate: (aggregate: AggregateName | null | undefined, event?: Event) => void
}

/** What the slot of a header cell gets. */
export function headerProps(api: TableApi, cell: HeaderLayoutCell): HeaderSlotProps<unknown> {
	const column = cell.column
	return {
		column,
		label: column.header ?? column.id,
		leaf: cell.leaf,
		sort: cell.leaf ? api.sortOf(column.id) : undefined,
		sortIndex: cell.leaf ? api.sortIndexOf(column.id) : undefined,
		// The mode of the table reads the modifier keys of the event.
		toggleSort: (event?: Event) => api.toggleSort(column.id, { event }),
		pin: cell.pin,
		selectColumn: (event?: Event) => api.selectColumnCells(column.id, event),
		formula: cell.leaf ? api.headerFormula(column.id) : undefined,
	}
}

/** What the slot of a cell of the row of letters gets. */
export function letterProps(api: TableApi, cell: LetterLayoutCell): LetterSlotProps<unknown> {
	return {
		column: cell.column,
		letter: cell.letter,
		corner: cell.corner,
		selectColumn: (event?: Event) => api.selectLetterColumn(cell.column.id, event),
	}
}

/**
 * What the slot of a cell of a data row gets. `rowState` is the state of
 * the row part and `cellState` the state of the cell part, as the renderer
 * has them: pass what its reactivity follows, so a new selection renders the
 * row and a new format renders the cell.
 */
export function cellProps(
	api: TableApi,
	row: DataLayoutRow,
	cell: BodyLayoutCell,
	rowState: PartState,
	cellState: PartState,
): CellSlotProps<unknown> {
	const { flat, node } = row
	const column = cell.column
	return {
		row: node.row,
		node,
		column,
		value: cellValue(node.row, column),
		// With the id of the row, the format of the cell decides the text.
		text: api.text(node.row, column, flat.id),
		format: cellState.format,
		selected: !!rowState.selected,
		expanded: !!rowState.expanded,
		expandable: flat.expandable,
		level: flat.level,
		pinned: flat.pinned,
		toggleSelected: (event?: Event) => api.toggleSelected(flat.id, event),
		toggleExpanded: (event?: Event) => api.toggleExpanded(flat.id, event),
		// The formula of the cell state is read so that a new formula renders the cell.
		formula:
			cellState.formula === undefined && !api.hasFormulas()
				? undefined
				: api.cellFormula(flat.id, column.id),
	}
}

/** What the editor slot of a cell gets, from the state of the cell part. */
export function editorProps(
	api: TableApi,
	row: DataLayoutRow,
	cell: BodyLayoutCell,
	cellState: PartState,
): EditorSlotProps<unknown> {
	const { node } = row
	const column = cell.column
	return {
		row: node.row,
		node,
		column,
		value: cellValue(node.row, column),
		text: editText(node.row, column),
		error: cellState.error,
		checking: !!cellState.checking,
		mode: api.edit.mode() ?? 'edit',
		typed: api.edit.typed(),
		save: (value: unknown, event?: Event) => api.saveEdit(value, event),
		cancel: () => api.cancelEdit(),
		formula: api.editorFormula(node.id, column.id),
		inputMode: api.inputModeOf(cellKey(node.id, column.id)),
	}
}

/** The `value` of the `editor` and `edit-error` parts of a cell: the id of the cell. */
export function editorValue(row: DataLayoutRow, cell: BodyLayoutCell): string {
	return cellKey(row.node.id, cell.column.id)
}

/** What the slot of the number of a row gets, in a column with `rowHeader`. */
export function rowHeaderProps(
	api: TableApi,
	row: DataLayoutRow,
	cell: BodyLayoutCell,
): RowHeaderSlotProps<unknown> {
	return {
		row: row.node.row,
		node: row.node,
		column: cell.column,
		number: api.rowNumber(row.flat.id) ?? 0,
		selectRow: (event?: Event) => api.selectRowCells(row.flat.id, event),
	}
}

/** What the slot of a detail row gets. */
export function detailProps(api: TableApi, row: DetailLayoutRow): DetailSlotProps<unknown> {
	return {
		row: row.node.row,
		node: row.node,
		toggleExpanded: (event?: Event) => api.toggleExpanded(row.node.id, event),
	}
}

/** What the slot of the label of a group row gets. */
export function groupProps(
	api: TableApi,
	row: GroupLayoutRow,
	cell: GroupLabelLayoutCell,
): GroupSlotProps<unknown> {
	const { group, flat, path } = row
	const totals = api.totals(group)
	const totalTexts: Record<string, string> = {}
	for (const total of api.allColumns()) {
		if (api.aggregateOf(total) !== undefined) {
			totalTexts[total.id] = api.totalText(total, totals[total.id])
		}
	}
	return {
		group,
		column: api.column(group.columnId),
		text: row.path.at(-1)?.text ?? toText(group.value),
		expanded: flat.expanded,
		level: flat.level,
		totals,
		totalTexts,
		path,
		covered: cell.covered,
		toggleExpanded: (event?: Event) => api.toggleExpanded(flat.id, event),
	}
}

/**
 * The texts of the totals that the label of a group row covers, when the
 * totals sit under their columns: those totals have no cell of their own,
 * so the label must say them.
 */
export function coveredTotalTexts(
	api: TableApi,
	row: GroupLayoutRow,
	cell: GroupLabelLayoutCell,
): string[] {
	if (!cell.totalsInColumns) return []
	const shown = cell.covered.filter((column) => api.aggregateOf(column) !== undefined)
	if (!shown.length) return []
	const totals = api.totals(row.group)
	return shown.map((column) => api.totalText(column, totals[column.id]))
}

/** What the slot of a total in a group row gets. */
export function groupTotalProps(
	api: TableApi,
	row: GroupLayoutRow,
	cell: GroupTotalLayoutCell,
): GroupTotalSlotProps<unknown> {
	const totals = api.totals(row.group)
	const value = totals[cell.column.id]
	const aggregate = aggregateName(api.aggregateOf(cell.column))
	return {
		group: row.group,
		column: cell.column,
		value,
		text: aggregate ? api.totalText(cell.column, value) : '',
		totals,
		aggregate,
		expanded: row.flat.expanded,
		level: row.flat.level,
		path: row.path,
	}
}

/** What the slot of a total in the footer gets. */
export function footProps(api: TableApi, cell: FootLayoutCell): FootSlotProps<unknown> {
	const totals = api.totals()
	const value = totals[cell.column.id]
	const aggregate = aggregateName(api.aggregateOf(cell.column))
	return {
		column: cell.column,
		value,
		text: aggregate ? api.totalText(cell.column, value) : '',
		totals,
		aggregate,
		setAggregate: (name: AggregateName | null | undefined, event?: Event) =>
			api.chooseAggregate(cell.column.id, name, event),
	}
}
