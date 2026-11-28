import type { TypesOf } from '@ui-sdk/core'
import {
	cellKey,
	cellValue,
	editText,
	aggregateName,
	toText,
	table,
	type TableOptions,
	type AggregateName,
	type CellFormat,
	type ColumnDef,
	type DataRow,
	type FlatRow,
	type FormulaError,
	type GroupPathEntry,
	type GroupRow,
	type RowPin,
	type SortDirection,
} from './index'
import type { tableElements } from './elements'

type PresentationKey = Exclude<keyof TableOptions, `on${string}` | `default${string}`>
const schema = table.options ?? {}

// Each model has a default and its own subscription. The other options can change
// the layout or text without changing primitive state, so read them after option updates.
export const referencePresentationKeys: readonly PresentationKey[] = Object.keys(schema).filter(
	(key): key is PresentationKey =>
		!key.startsWith('on') &&
		!key.startsWith('default') &&
		!Object.hasOwn(schema, `default${key.charAt(0).toUpperCase()}${key.slice(1)}`),
)

/** The keys of the state that decide which rows and columns the table has. */
export const referenceStructureKeys = [
	'revision',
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
	'columnAggregates',
] as const
/** What `rowAttrs` gets: which row of the table asks for its attributes. */
export type RowAttrsContext<Row> =
	| { kind: 'header'; index: number }
	/** The row of letters, with the `columnLetters` option. */
	| { kind: 'letters' }
	| {
			kind: 'row'
			row: Row
			node: DataRow<Row>
			/** The place of the row among the rows of the body, from 0. */
			index: number
			level: number
	  }
	| {
			kind: 'group'
			group: GroupRow<Row>
			index: number
			level: number
			/** The groups from the outermost one down to this group. */
			path: readonly GroupPathEntry<Row>[]
	  }
	| { kind: 'detail'; row: Row; node: DataRow<Row>; index: number }
	| { kind: 'foot' }
	| { kind: 'empty' }

/** What `cellAttrs` gets: which cell of the table asks for its attributes. */
export type CellAttrsContext<Row> =
	| { kind: 'header'; column: ColumnDef<Row>; leaf: boolean }
	/** A cell of the row of letters. `letter` is `undefined` for a column that leads the table. */
	| { kind: 'letter'; column: ColumnDef<Row>; letter: string | undefined; corner: boolean }
	| { kind: 'cell'; column: ColumnDef<Row>; row: Row; node: DataRow<Row>; value: unknown }
	| { kind: 'group'; group: GroupRow<Row>; path: readonly GroupPathEntry<Row>[] }
	| {
			/** A cell of a group row under one column: its total, or nothing for a column without one. */
			kind: 'group-total'
			group: GroupRow<Row>
			column: ColumnDef<Row>
			value: unknown
			path: readonly GroupPathEntry<Row>[]
	  }
	| { kind: 'detail'; row: Row; node: DataRow<Row> }
	| { kind: 'foot'; column: ColumnDef<Row> }
	| { kind: 'empty' }

export type PartAttrs = Record<string, unknown>

/**
 * Attributes for the elements that the table renders itself, such as a class
 * or a `data-*` attribute. The table calls `rowAttrs` when it renders its
 * rows, and not for a new selection or a new active cell: show such state
 * with the `data-*` and `aria-*` attributes that the parts carry. A row whose
 * own state changed renders its cells, so `cellAttrs` runs for that row.
 * Pass the same function while its answers are the same, because a new
 * function renders every row again.
 *
 * What the table sets itself stays the table's: the props of its parts
 * (`value`, `index`, `colspan` and the others), `role`, `tabindex`, and the
 * `aria-*` and `data-*` attributes that show its state. Such a name in the
 * answer of the caller is left out.
 */
export type TableAttrsProps<Row> = {
	/** Attributes of a `tr` element. */
	rowAttrs?: (context: RowAttrsContext<Row>) => PartAttrs | undefined
	/** Attributes of a `th` or `td` element. */
	cellAttrs?: (context: CellAttrsContext<Row>) => PartAttrs | undefined
	/** Attributes of the `thead`, `tbody` and `tfoot` elements. */
	sectionAttrs?: { head?: PartAttrs; body?: PartAttrs; foot?: PartAttrs }
}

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

export type ReferenceSlots<Row, T> = {
	/** One header cell. `header-{column id}` wins over `header`. */
	[name: `header-${string}`]: (props: HeaderSlotProps<Row>) => T
	/** One body cell. `col-{column id}` wins over `cell`. */
	[name: `col-${string}`]: (props: CellSlotProps<Row>) => T
	/** One total in the footer. `foot-{column id}` wins over `foot`. */
	[name: `foot-${string}`]: (props: FootSlotProps<Row>) => T
	/**
	 * The cell of a group row under one column, which holds the total of the
	 * group for that column. `group-total-{column id}` wins over `group-total`.
	 */
	[name: `group-total-${string}`]: (props: GroupTotalSlotProps<Row>) => T
	/**
	 * The editor of one cell, in place of the text field of the table.
	 * `edit-{column id}` wins over `editor`. The control must take focus itself.
	 */
	[name: `edit-${string}`]: (props: EditorSlotProps<Row>) => T
} & {
	/** The editor of a cell, in place of the text field of the table. The control must take focus itself. */
	editor?: (props: EditorSlotProps<Row>) => T
	/** One header cell, for every column without a `header-{column id}` slot. */
	header?: (props: HeaderSlotProps<Row>) => T
	/** One body cell, for every column without a `col-{column id}` slot. */
	cell?: (props: CellSlotProps<Row>) => T
	/** One total in the footer, for every column without a `foot-{column id}` slot. */
	foot?: (props: FootSlotProps<Row>) => T
	/** The label cell of a group row. */
	group?: (props: GroupSlotProps<Row>) => T
	/** The cell of a group row under one column, for every column without a `group-total-{column id}` slot. */
	'group-total'?: (props: GroupTotalSlotProps<Row>) => T
	/** The cell with the number of a row, in a column with `rowHeader`. */
	'row-header'?: (props: RowHeaderSlotProps<Row>) => T
	/** A cell of the row of letters, with the `columnLetters` option. Without it, the cell shows the letter. */
	letter?: (props: LetterSlotProps<Row>) => T
	/** The detail row of a row, for the rows that `hasDetail` names. */
	detail?: (props: DetailSlotProps<Row>) => T
	/** Shown in place of the rows when no row passes the filters. */
	empty?: () => T
	/** Shown in place of the rows while `loading` is set and the table has no rows. */
	loading?: () => T
}
// The names that belong to the table on the elements it renders: the props
// of the parts, and the attributes that carry its roles and its state. A
// caller that could set them could show a row as selected that is not, or
// give two rows one place.
const OWN_ATTRS: ReadonlySet<string> = new Set([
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
	'aria-expanded',
	'aria-invalid',
	'aria-level',
	'aria-multiselectable',
	'aria-posinset',
	'aria-readonly',
	'aria-rowcount',
	'aria-rowindex',
	'aria-selected',
	'aria-setsize',
	'aria-sort',
	'data-active',
	'data-aggregate',
	'data-align',
	'data-bold',
	'data-cell-selection',
	'data-checking',
	'data-color',
	'data-column',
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
	'data-grabbed',
	'data-invalid',
	'data-italic',
	'data-kind',
	'data-lead',
	'data-loading',
	'data-moving',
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
/** The attributes of a caller without the names that belong to the table. */
function callerAttrs(attrs: PartAttrs | undefined): PartAttrs | undefined {
	if (!attrs) return undefined
	let kept: PartAttrs | undefined
	for (const name in attrs) {
		if (!OWN_ATTRS.has(name.toLowerCase())) continue
		// Most answers hold a class and nothing of the table's: they pass as they are.
		kept ??= { ...attrs }
		delete kept[name]
	}
	return kept ?? attrs
}

export type ReferenceApi = TypesOf<typeof table>['api']
export type ReferenceKind =
	| Exclude<keyof typeof tableElements, 'root'>
	| 'button'
	| 'colgroup'
	| 'header-cell'
export type ReferenceState = {
	selected?: boolean
	expanded?: boolean
	editing?: boolean
	checking?: boolean
	error?: string
	fillHandle?: boolean
	format?: CellFormat
	formula?: string
}
export type ReferenceContent<T> = T | string | null | undefined | ReferenceContent<T>[]
export type ReferenceFactory<T> = (
	kind: ReferenceKind,
	props: PartAttrs,
	children?: (state: ReferenceState) => ReferenceContent<T>,
) => T
export type ReferenceOptions<T> = TableAttrsProps<unknown> & {
	slots?: ReferenceSlots<unknown, T>
	shown?: (value: T | undefined) => T | undefined
}
export type ReferenceNode = {
	kind: ReferenceKind
	props: PartAttrs
	children?: (state: ReferenceState) => ReferenceChild
}
export type ReferenceChild = ReferenceContent<ReferenceNode>
const descriptor: ReferenceFactory<ReferenceChild> = (kind, props, children) => ({
	kind,
	props,
	children,
})
export function buildReference(
	api: ReferenceApi,
	options?: ReferenceOptions<ReferenceChild>,
): ReferenceChild[] {
	return renderReference(api, descriptor, options)
}
export function renderReference<T>(
	api: ReferenceApi,
	h: ReferenceFactory<T>,
	props: ReferenceOptions<T> = {},
): ReferenceContent<T>[] {
	const slots = props.slots ?? {}
	const shown = props.shown ?? ((value: T | undefined) => value)
	const rowAttrs = (context: RowAttrsContext<unknown>) => callerAttrs(props.rowAttrs?.(context))
	const cellAttrs = (context: CellAttrsContext<unknown>) => callerAttrs(props.cellAttrs?.(context))
	const sectionAttrs = (section: 'head' | 'body' | 'foot') =>
		callerAttrs(props.sectionAttrs?.[section]) ?? {}
	// The key of a cell part. The two prefixes keep a header cell apart from the
	// cell of a row that has the id "header".
	const headerKey = (columnId: string) => `h|${columnId}`
	const letterKey = (columnId: string) => `l|${columnId}`
	const cellId = (rowId: string, columnId: string) => `r|${rowId}|${columnId}`
	const groupKey = (rowId: string) => `g|${rowId}`
	const groupTotalKey = (rowId: string, columnId: string) => `t|${rowId}|${columnId}`
	const detailKey = (rowId: string) => `d|${rowId}`
	const footKey = (columnId: string) => `f|${columnId}`

	/** The row of letters above the header rows: one cell for each column in view. */
	function letterRow() {
		return h(
			'header-row',
			{ ...rowAttrs({ kind: 'letters' }), key: 'letters', value: 'letters', index: 0 },
			() =>
				api.columns().map((column, col) => {
					const letter = api.letterOf(column.id)
					const corner = api.isCorner(col)
					return h(
						'header-cell',
						{
							...cellAttrs({ kind: 'letter', column, letter, corner }),
							key: column.id,
							value: letterKey(column.id),
							row: 0,
							col,
							header: true,
						},
						() =>
							slots.letter
								? slots.letter({
										column,
										letter,
										corner,
										selectColumn: (event?: Event) => api.selectLetterColumn(column.id, event),
									})
								: (letter ?? ''),
					)
				}),
		)
	}

	function headerRows() {
		// The header rows come after the row of letters in the grid.
		const above = api.letterRowCount()
		const rows = api.headerRows().map((cells, layoutIndex) => {
			const index = layoutIndex + above
			return h(
				'header-row',
				{
					...rowAttrs({ kind: 'header', index: layoutIndex }),
					key: `header-${layoutIndex}`,
					value: `header-${layoutIndex}`,
					index,
				},
				() =>
					cells.map((cell) => {
						const column = cell.column
						return h(
							'header-cell',
							{
								...cellAttrs({ kind: 'header', column, leaf: cell.leaf }),
								// The key is the column, so the element stays with its column when the order changes.
								key: cell.key,
								value: headerKey(cell.key),
								row: cell.row + above,
								col: cell.col,
								colspan: cell.colSpan,
								rowspan: cell.rowSpan,
								header: true,
							},
							() => {
								const label = column.header ?? column.id
								// The mode of the table reads the modifier keys of the event.
								const toggleSort = (event?: Event) => api.toggleSort(column.id, { event })
								const slot = slots[`header-${column.id}`] ?? slots.header
								const content = slot
									? slot({
											column,
											label,
											leaf: cell.leaf,
											sort: cell.leaf ? api.sortOf(column.id) : undefined,
											sortIndex: cell.leaf ? api.sortIndexOf(column.id) : undefined,
											toggleSort,
											pin: cell.pin,
											selectColumn: (event?: Event) => {
												if (!cell.leaf) {
													throw new Error(
														`"${column.id}" is a header group. \`selectColumn\` selects the cells of one column.`,
													)
												}
												api.selectColumnCells(column.id, event)
											},
											formula: cell.leaf ? api.headerFormula(column.id) : undefined,
										})
									: cell.leaf && column.sortable
										? h('button', { type: 'button', onClick: toggleSort }, () => label)
										: label
								if (!cell.leaf || !api.canResize(column.id)) return content
								return [content, h('resizer', { key: 'resizer', value: column.id })]
							},
						)
					}),
			)
		})
		return above ? [letterRow(), ...rows] : rows
	}

	function groupRow(
		flat: FlatRow<unknown>,
		group: GroupRow<unknown>,
		index: number,
		position: number,
		columns: readonly ColumnDef[],
	) {
		const path = api.groupPath(group)
		// With totals under their columns, the label covers the first columns
		// and each column after them has a cell. Else the label is the row.
		const split = api.groupSpan()
		const span = split ?? columns.length
		const covered = columns.slice(0, span)
		const attrs = rowAttrs({ kind: 'group', group, index: position, level: flat.level, path })

		const label = () => {
			const column = api.column(group.columnId)
			const text = path.at(-1)?.text ?? toText(group.value)
			const toggleExpanded = (event?: Event) => api.toggleExpanded(flat.id, event)
			if (slots.group) {
				const totals = api.totals(group)
				const totalTexts: Record<string, string> = {}
				for (const total of api.allColumns()) {
					if (api.aggregateOf(total) !== undefined) {
						totalTexts[total.id] = api.totalText(total, totals[total.id])
					}
				}
				return slots.group({
					group,
					column,
					text,
					expanded: flat.expanded,
					level: flat.level,
					totals,
					totalTexts,
					path,
					covered,
					toggleExpanded,
				})
			}
			const button = h('button', { type: 'button', onClick: toggleExpanded }, () =>
				api.groupText(group),
			)
			// A total of a column under the label has no cell of its own, so the label says it.
			const hidden = split === undefined ? [] : covered.filter((total) => api.aggregateOf(total))
			if (!hidden.length) return button
			const totals = api.totals(group)
			return [button, ...hidden.map((total) => ` ${api.totalText(total, totals[total.id])}`)]
		}

		return h('row', { ...attrs, key: flat.id, value: flat.id, index }, () => [
			h(
				'cell',
				{
					...cellAttrs({ kind: 'group', group, path }),
					key: 'label',
					value: groupKey(flat.id),
					row: index,
					col: 0,
					colspan: span,
				},
				label,
			),
			...columns.slice(span).map((column, offset) => {
				const totals = api.totals(group)
				const value = totals[column.id]
				const aggregate = aggregateName(api.aggregateOf(column))
				// The text is made when the cell renders: a new format of the column
				// renders this cell, and not its row.
				const text = () => (aggregate ? api.totalText(column, value) : '')
				const slot = slots[`group-total-${column.id}`] ?? slots['group-total']
				return h(
					'cell',
					{
						...cellAttrs({ kind: 'group-total', group, column, value, path }),
						key: column.id,
						value: groupTotalKey(flat.id, column.id),
						row: index,
						col: span + offset,
					},
					() =>
						slot
							? slot({
									group,
									column,
									value,
									text: text(),
									totals,
									aggregate,
									expanded: flat.expanded,
									level: flat.level,
									path,
								})
							: text(),
				)
			}),
		])
	}

	function dataRow(
		flat: FlatRow<unknown>,
		node: DataRow<unknown>,
		index: number,
		position: number,
		columns: readonly ColumnDef[],
	) {
		const toggleSelected = (event?: Event) => api.toggleSelected(flat.id, event)
		const toggleExpanded = (event?: Event) => api.toggleExpanded(flat.id, event)

		/** What a cell holds: its editor, or its content, with the fill handle in the cell at the corner of the selected cells. */
		function inCell(column: ColumnDef, col: number, state: ReferenceState, cell: ReferenceState) {
			if (cell.editing) return editor(node, column, cell.error, !!cell.checking)
			// The render reads the formula of the state, so a new formula renders this cell.
			const shown = content(column, col, state, cell.format, cell.formula)
			return cell.fillHandle ? [shown, h('fill-handle', { key: 'fill-handle' })] : shown
		}

		function content(
			column: ColumnDef,
			col: number,
			state: ReferenceState,
			format: CellFormat | undefined,
			own?: string,
		) {
			// With the id of the row, the format of the cell decides the text.
			const text = api.text(node.row, column, flat.id)
			const slot = slots[`col-${column.id}`] ?? slots.cell
			if (slot) {
				return slot({
					row: node.row,
					node,
					column,
					value: cellValue(node.row, column),
					text,
					format,
					selected: !!state.selected,
					expanded: !!state.expanded,
					expandable: flat.expandable,
					level: flat.level,
					pinned: flat.pinned,
					toggleSelected,
					toggleExpanded,
					formula:
						own === undefined && !api.hasFormulas()
							? undefined
							: api.cellFormula(flat.id, column.id),
				})
			}
			// Without a slot, the first cell of a tree row still needs a way to open it.
			return col === 0 && flat.expandable
				? [
						h(
							'button',
							{
								type: 'button',
								'aria-label': api.message(state.expanded ? 'collapseRow' : 'expandRow')(),
								onClick: toggleExpanded,
							},
							() => api.message(state.expanded ? 'collapseSign' : 'expandSign')(),
						),
						' ',
						text,
					]
				: text
		}

		return h(
			'row',
			{
				...rowAttrs({ kind: 'row', row: node.row, node, index: position, level: flat.level }),
				key: flat.id,
				value: flat.id,
				index,
			},
			(state) =>
				columns.map((column, col) =>
					column.rowHeader
						? rowHeader(column, col)
						: h(
								'cell',
								{
									...(props.cellAttrs
										? cellAttrs({
												kind: 'cell',
												column,
												row: node.row,
												node,
												value: cellValue(node.row, column),
											})
										: undefined),
									key: column.id,
									value: cellId(flat.id, column.id),
									row: index,
									col,
								},
								(cell) => inCell(column, col, state, cell),
							),
				),
		)

		// The number of the row is its header: a `th`, as the header of a column is.
		function rowHeader(column: ColumnDef, col: number) {
			return h(
				'header-cell',
				{
					...(props.cellAttrs
						? cellAttrs({ kind: 'cell', column, row: node.row, node, value: undefined })
						: undefined),
					key: column.id,
					value: cellId(flat.id, column.id),
					row: index,
					col,
				},
				() => {
					const number = api.rowNumber(flat.id) ?? 0
					return slots['row-header']
						? slots['row-header']({
								row: node.row,
								node,
								column,
								number,
								selectRow: (event?: Event) => api.selectRowCells(flat.id, event),
							})
						: String(number)
				},
			)
		}
	}

	function editor(
		node: DataRow<unknown>,
		column: ColumnDef,
		error: string | undefined,
		checking: boolean,
	) {
		const id = cellKey(node.id, column.id)
		const slot = slots[`edit-${column.id}`] ?? slots.editor
		if (slot) {
			return slot({
				row: node.row,
				node,
				column,
				value: cellValue(node.row, column),
				text: editText(node.row, column),
				error,
				checking,
				mode: api.edit.mode() ?? 'edit',
				typed: api.edit.typed(),
				save: (value: unknown, event?: Event) => api.saveEdit(value, event),
				cancel: () => api.cancelEdit(),
				formula: api.editorFormula(node.id, column.id),
				inputMode: api.inputModeOf(id),
			})
		}
		return [
			h('editor', { key: 'editor', value: id }),
			error === undefined ? null : h('edit-error', { key: 'error', value: id }, () => error),
		]
	}

	function detailRow(
		flat: FlatRow<unknown>,
		node: DataRow<unknown>,
		index: number,
		position: number,
		span: number,
	) {
		const attrs = rowAttrs({ kind: 'detail', row: node.row, node, index: position })
		return h('row', { ...attrs, key: flat.id, value: flat.id, index }, () =>
			h(
				'cell',
				{
					...cellAttrs({ kind: 'detail', row: node.row, node }),
					value: detailKey(node.id),
					row: index,
					col: 0,
					colspan: span,
				},
				() =>
					slots.detail?.({
						row: node.row,
						node,
						toggleExpanded: (event?: Event) => api.toggleExpanded(node.id, event),
					}),
			),
		)
	}

	function bodyRow(flat: FlatRow<unknown>, index: number, columns: readonly ColumnDef[]) {
		// The grid counts the header rows first. A caller counts the rows of the body.
		const position = index - api.headerRowCount()
		if (flat.node.kind === 'group') {
			return groupRow(flat, flat.node, index, position, columns)
		}
		if (flat.detail) return detailRow(flat, flat.node, index, position, columns.length)
		return dataRow(flat, flat.node, index, position, columns)
	}

	/**
	 * The rows of the body. With a row window, the rows of the list that are
	 * not near the scroll frame give way to spacers; the pinned rows are
	 * always there.
	 */
	function bodyRows(
		rows: readonly FlatRow<unknown>[],
		head: number,
		columns: readonly ColumnDef[],
	) {
		const parts = api.windowParts()
		if (!parts) return rows.map((flat, position) => bodyRow(flat, head + position, columns))
		const { top, bottom } = api.pinnedRows()
		const list = api.listRows()
		const first = head + top.length
		const rendered: ReferenceContent<T>[] = top.map((flat, position) =>
			bodyRow(flat, head + position, columns),
		)
		for (const part of parts) {
			if (part.kind === 'gap') {
				rendered.push(h('spacer', { key: part.key, value: part.key, size: part.size }))
				continue
			}
			for (let position = part.from; position < part.to; position++) {
				const flat = list[position]
				if (flat) rendered.push(bodyRow(flat, first + position, columns))
			}
		}
		bottom.forEach((flat, position) =>
			rendered.push(bodyRow(flat, first + list.length + position, columns)),
		)
		return rendered
	}

	function footRow(columns: readonly ColumnDef[], index: number) {
		if (!api.footerRowCount()) return null
		const totals = api.totals()
		return h('foot', sectionAttrs('foot'), () =>
			h('plain-row', { ...rowAttrs({ kind: 'foot' }), index, footer: true }, () =>
				columns.map((column, col) => {
					const value = totals[column.id]
					const aggregate = aggregateName(api.aggregateOf(column))
					// As in a group row: the text is made when the cell renders.
					const text = () => (aggregate ? api.totalText(column, value) : '')
					const slot = slots[`foot-${column.id}`] ?? slots.foot
					return h(
						'cell',
						{
							...cellAttrs({ kind: 'foot', column }),
							key: column.id,
							value: footKey(column.id),
							row: index,
							col,
						},
						() =>
							slot
								? slot({
										column,
										value,
										text: text(),
										totals,
										aggregate,
										setAggregate: (name: AggregateName | null | undefined, event?: Event) =>
											api.chooseAggregate(column.id, name, event),
									})
								: text(),
					)
				}),
			),
		)
	}

	function emptyRow(index: number, span: number) {
		const attrs = rowAttrs({ kind: 'empty' })
		return h('plain-row', { ...attrs, key: 'empty', index, 'data-kind': 'empty' }, () =>
			h(
				'cell',
				{ ...cellAttrs({ kind: 'empty' }), value: 'empty', row: index, col: 0, colspan: span },
				() =>
					api.loading()
						? (shown(slots.loading?.()) ?? api.message('loading')())
						: (shown(slots.empty?.()) ?? api.message('noRows')()),
			),
		)
	}

	const columns = api.columns()
	const rows = api.rows()
	const head = api.headerRowCount()
	return [
		h('colgroup', {}, () =>
			columns.map((column) => h('col', { key: column.id, value: column.id })),
		),
		h('head', sectionAttrs('head'), headerRows),
		h('body', sectionAttrs('body'), () =>
			rows.length ? bodyRows(rows, head, columns) : emptyRow(head, columns.length),
		),
		footRow(columns, head + Math.max(1, rows.length)),
	]
}
