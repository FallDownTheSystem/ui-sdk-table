import { cellValue } from './rows/columns'
import { table, type TableOptions } from './table'
import type { ColumnDef, DataRow, GroupRow } from './rows/types'
import type { GroupPathEntry, TableApi } from './table'
import type { tableElements } from './elements'
import {
	callerAttrs,
	cellProps,
	coveredTotalTexts,
	detailProps,
	editorProps,
	editorValue,
	footProps,
	groupProps,
	groupTotalProps,
	headerProps,
	letterProps,
	rowHeaderProps,
	tableLayout,
	tableStructureKeys,
	type BodyLayoutCell,
	type BodyLayoutRow,
	type CellSlotProps,
	type DataLayoutRow,
	type DetailSlotProps,
	type EditorSlotProps,
	type FootSlotProps,
	type GroupLayoutRow,
	type GroupSlotProps,
	type GroupTotalSlotProps,
	type HeaderLayoutRow,
	type HeaderSlotProps,
	type LetterSlotProps,
	type LettersLayoutRow,
	type PartAttrs,
	type PartState,
	type RowHeaderSlotProps,
	type SpacerLayoutCell,
} from './render'

export type {
	CellSlotProps,
	DetailSlotProps,
	EditorSlotProps,
	FootSlotProps,
	GroupSlotProps,
	GroupTotalSlotProps,
	HeaderSlotProps,
	LetterSlotProps,
	PartAttrs,
	RowHeaderSlotProps,
} from './render'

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

/** The keys of the state that decide which rows and columns the table has. Same as `tableStructureKeys`. */
export const referenceStructureKeys = tableStructureKeys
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
	rowAttrs?: ((context: RowAttrsContext<Row>) => PartAttrs | undefined) | undefined
	/** Attributes of a `th` or `td` element. */
	cellAttrs?: ((context: CellAttrsContext<Row>) => PartAttrs | undefined) | undefined
	/** Attributes of the `thead`, `tbody` and `tfoot` elements. */
	sectionAttrs?:
		| { head?: PartAttrs | undefined; body?: PartAttrs | undefined; foot?: PartAttrs | undefined }
		| undefined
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

export type ReferenceApi = TableApi
export type ReferenceKind =
	| Exclude<keyof typeof tableElements, 'root'>
	| 'button'
	| 'colgroup'
	| 'header-cell'
export type ReferenceState = PartState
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

/**
 * The reference table: the plan of `tableLayout` with the props of the
 * `*Props` builders, as parts of a renderer. The content of each slot that
 * the caller does not give is decided here.
 */
export function renderReference<T>(
	api: ReferenceApi,
	h: ReferenceFactory<T>,
	props: ReferenceOptions<T> = {},
): ReferenceContent<T>[] {
	const slots = props.slots ?? {}
	const shown = props.shown ?? ((value: T | undefined) => value)
	const rowAttrs = (context: RowAttrsContext<unknown>) => callerAttrs(props.rowAttrs?.(context))
	/** `span` is the columns of the markup that a cell covers when the column window cuts it. */
	const cellAttrs = (context: CellAttrsContext<unknown>, span?: number) =>
		callerAttrs(props.cellAttrs?.(context), span !== undefined)
	const sectionAttrs = (section: 'head' | 'body' | 'foot') =>
		callerAttrs(props.sectionAttrs?.[section]) ?? {}
	const layout = tableLayout(api)

	const spacer = (cell: SpacerLayoutCell) =>
		h('cell-spacer', { key: cell.key, value: cell.value, size: cell.size })

	function letterRow(row: LettersLayoutRow) {
		return h(
			'header-row',
			{ ...rowAttrs({ kind: 'letters' }), key: row.key, value: row.value, index: row.index },
			() =>
				row.parts.map((cell) =>
					cell.kind === 'spacer'
						? spacer(cell)
						: h(
								'header-cell',
								{
									...cellAttrs({
										kind: 'letter',
										column: cell.column,
										letter: cell.letter,
										corner: cell.corner,
									}),
									key: cell.key,
									value: cell.value,
									row: cell.row,
									col: cell.col,
									header: true,
								},
								() => (slots.letter ? slots.letter(letterProps(api, cell)) : (cell.letter ?? '')),
							),
				),
		)
	}

	function headerRow(row: HeaderLayoutRow) {
		return h(
			'header-row',
			{
				...rowAttrs({ kind: 'header', index: row.position }),
				key: row.key,
				value: row.value,
				index: row.index,
			},
			() =>
				row.parts.map((cell) => {
					if (cell.kind === 'spacer') return spacer(cell)
					const column = cell.column
					return h(
						'header-cell',
						{
							...cellAttrs({ kind: 'header', column, leaf: cell.leaf }, cell.span),
							key: cell.key,
							value: cell.value,
							row: cell.row,
							col: cell.col,
							colspan: cell.colspan,
							rowspan: cell.rowspan,
							span: cell.span,
							header: true,
						},
						() => {
							const slot = slots[`header-${column.id}`] ?? slots.header
							const label = column.header ?? column.id
							const content = slot
								? slot(headerProps(api, cell))
								: cell.leaf && column.sortable
									? h(
											'button',
											{
												type: 'button',
												onClick: (event?: Event) => api.toggleSort(column.id, { event }),
											},
											() => label,
										)
									: label
							if (!cell.leaf || !api.canResize(column.id)) return content
							return [content, h('resizer', { key: 'resizer', value: column.id })]
						},
					)
				}),
		)
	}

	function groupRow(row: GroupLayoutRow) {
		const { flat, group, path } = row
		const attrs = rowAttrs({ kind: 'group', group, index: row.position, level: flat.level, path })
		return h('row', { ...attrs, key: row.key, value: row.value, index: row.index }, () =>
			row.parts.map((cell) => {
				if (cell.kind === 'spacer') return spacer(cell)
				if (cell.kind === 'group-label') {
					return h(
						'cell',
						{
							...cellAttrs({ kind: 'group', group, path }, cell.span),
							key: cell.key,
							value: cell.value,
							row: cell.row,
							col: cell.col,
							colspan: cell.colspan,
							span: cell.span,
						},
						() => {
							if (slots.group) return slots.group(groupProps(api, row, cell))
							const button = h(
								'button',
								{
									type: 'button',
									onClick: (event?: Event) => api.toggleExpanded(flat.id, event),
								},
								() => api.groupText(group),
							)
							// A total of a column under the label has no cell of its own, so the label says it.
							const covered = coveredTotalTexts(api, row, cell)
							return covered.length ? [button, ...covered.map((text) => ` ${text}`)] : button
						},
					)
				}
				const column = cell.column
				const slot = slots[`group-total-${column.id}`] ?? slots['group-total']
				return h(
					'cell',
					{
						...cellAttrs({
							kind: 'group-total',
							group,
							column,
							value: api.totals(group)[column.id],
							path,
						}),
						key: cell.key,
						value: cell.value,
						row: cell.row,
						col: cell.col,
					},
					// The text is made when the cell renders: a new format of the column
					// renders this cell, and not its row.
					() => {
						const total = groupTotalProps(api, row, cell)
						return slot ? slot(total) : total.text
					},
				)
			}),
		)
	}

	function dataRow(row: DataLayoutRow) {
		const { flat, node } = row

		/** What a cell holds: its editor, or its content, with the fill handle in the cell at the corner of the selected cells. */
		function inCell(cell: BodyLayoutCell, state: ReferenceState, own: ReferenceState) {
			if (own.editing) return editor(cell, own)
			const content = cellContent(cell, state, own)
			return own.fillHandle ? [content, h('fill-handle', { key: 'fill-handle' })] : content
		}

		function cellContent(cell: BodyLayoutCell, state: ReferenceState, own: ReferenceState) {
			const slot = slots[`col-${cell.column.id}`] ?? slots.cell
			if (slot) return slot(cellProps(api, row, cell, state, own))
			// With the id of the row, the format of the cell decides the text.
			const text = api.text(node.row, cell.column, flat.id)
			// Without a slot, the first cell of a tree row still needs a way to open it.
			return cell.col === 0 && flat.expandable
				? [
						h(
							'button',
							{
								type: 'button',
								'aria-label': api.message(state.expanded ? 'collapseRow' : 'expandRow')(),
								onClick: (event?: Event) => api.toggleExpanded(flat.id, event),
							},
							() => api.message(state.expanded ? 'collapseSign' : 'expandSign')(),
						),
						' ',
						text,
					]
				: text
		}

		function editor(cell: BodyLayoutCell, own: ReferenceState) {
			const slot = slots[`edit-${cell.column.id}`] ?? slots.editor
			if (slot) return slot(editorProps(api, row, cell, own))
			const id = editorValue(row, cell)
			return [
				h('editor', { key: 'editor', value: id }),
				own.error === undefined
					? null
					: h('edit-error', { key: 'error', value: id }, () => own.error),
			]
		}

		// Only a caller with `cellAttrs` pays for the context of each cell.
		const attrsOf = (cell: BodyLayoutCell) =>
			props.cellAttrs
				? cellAttrs({
						kind: 'cell',
						column: cell.column,
						row: node.row,
						node,
						// The number of a row is no value of the data.
						value: cell.rowHeader ? undefined : cellValue(node.row, cell.column),
					})
				: undefined

		return h(
			'row',
			{
				...rowAttrs({ kind: 'row', row: node.row, node, index: row.position, level: flat.level }),
				key: row.key,
				value: row.value,
				index: row.index,
			},
			(state) =>
				row.parts.map((cell) => {
					if (cell.kind === 'spacer') return spacer(cell)
					const place = { key: cell.key, value: cell.value, row: cell.row, col: cell.col }
					// The number of the row is its header: a `th`, as the header of a column is.
					if (cell.rowHeader) {
						return h('header-cell', { ...attrsOf(cell), ...place }, () =>
							slots['row-header']
								? slots['row-header'](rowHeaderProps(api, row, cell))
								: String(api.rowNumber(flat.id) ?? 0),
						)
					}
					return h('cell', { ...attrsOf(cell), ...place }, (own) => inCell(cell, state, own))
				}),
		)
	}

	function bodyRow(row: BodyLayoutRow) {
		switch (row.kind) {
			case 'spacer':
				return h('spacer', { key: row.key, value: row.value, size: row.size })
			case 'group':
				return groupRow(row)
			case 'row':
				return dataRow(row)
			case 'detail': {
				const [cell] = row.parts
				const attrs = rowAttrs({
					kind: 'detail',
					row: row.node.row,
					node: row.node,
					index: row.position,
				})
				return h('row', { ...attrs, key: row.key, value: row.value, index: row.index }, () =>
					h(
						'cell',
						{
							...cellAttrs({ kind: 'detail', row: row.node.row, node: row.node }, cell.span),
							value: cell.value,
							row: cell.row,
							col: cell.col,
							colspan: cell.colspan,
							span: cell.span,
						},
						() => slots.detail?.(detailProps(api, row)),
					),
				)
			}
			case 'empty': {
				const [cell] = row.parts
				return h(
					'plain-row',
					{ ...rowAttrs({ kind: 'empty' }), key: row.key, index: row.index, 'data-kind': 'empty' },
					() =>
						h(
							'cell',
							{
								...cellAttrs({ kind: 'empty' }, cell.span),
								value: cell.value,
								row: cell.row,
								col: cell.col,
								colspan: cell.colspan,
								span: cell.span,
							},
							() =>
								api.loading()
									? (shown(slots.loading?.()) ?? api.message('loading')())
									: (shown(slots.empty?.()) ?? api.message('noRows')()),
						),
				)
			}
		}
	}

	function footRow() {
		const foot = layout.foot
		if (!foot) return null
		return h('foot', sectionAttrs('foot'), () =>
			h('plain-row', { ...rowAttrs({ kind: 'foot' }), index: foot.index, footer: true }, () =>
				foot.parts.map((cell) => {
					if (cell.kind === 'spacer') return spacer(cell)
					const slot = slots[`foot-${cell.column.id}`] ?? slots.foot
					return h(
						'cell',
						{
							...cellAttrs({ kind: 'foot', column: cell.column }),
							key: cell.key,
							value: cell.value,
							row: cell.row,
							col: cell.col,
						},
						// As in a group row: the text is made when the cell renders.
						() => {
							const total = footProps(api, cell)
							return slot ? slot(total) : total.text
						},
					)
				}),
			),
		)
	}

	return [
		h('colgroup', {}, () =>
			layout.cols.map((col) =>
				col.kind === 'spacer'
					? h('col-spacer', { key: col.key, value: col.value, size: col.size })
					: h('col', { key: col.key, value: col.value }),
			),
		),
		h('head', sectionAttrs('head'), () =>
			layout.head.map((row) => (row.kind === 'letters' ? letterRow(row) : headerRow(row))),
		),
		h('body', sectionAttrs('body'), () => layout.body.map(bodyRow)),
		footRow(),
	]
}
