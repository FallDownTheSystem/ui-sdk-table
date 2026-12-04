import { createController, type PropsOf, type StateOf, type TypesOf } from '@ui-sdk/core'
import { createParts, type PartProps } from '@ui-sdk/svelte/primitive'
import type { Component, ComponentConstructorOptions, SvelteComponent } from 'svelte'
import { table, type FlatRow, type TableController, type TableOptions } from 'ui-sdk-table-core'
import { tableElements } from 'ui-sdk-table-core/elements'

const {
	Root,
	Head: TableHead,
	Body,
	Foot: TableFoot,
	Col: TableCol,
	HeaderRow: TableHeaderRow,
	PlainRow: TablePlainRow,
	Spacer: TableSpacer,
	ColSpacer: TableColSpacer,
	CellSpacer: TableCellSpacer,
	Row,
	Cell,
	Editor: TableEditor,
	EditError: TableEditError,
	FillHandle: TableFillHandle,
	Resizer: TableResizer,
} = createParts(table, tableElements)

const { Cell: HeaderCell } = createParts(table, { cell: 'th' })

type Api = TypesOf<typeof table>['api']
type RowState = { selected: boolean; expanded: boolean; expandable: boolean; level: number }
type CellState = {
	format: ReturnType<Api['formatAt']>
	totalFormats: ReturnType<Api['totalFormatsAt']>
	editing: boolean
	checking: boolean
	error: string | undefined
	fillHandle: boolean
	formula: string | undefined
}

type RowProps = PropsOf<typeof table, 'row'>
type CellProps = PropsOf<typeof table, 'cell'>

// Explicitly typed keyed slots in core retain their props but erase the snippet state type.
const TableRow = Row as Component<RowProps & PartProps<'tr', RowState, keyof RowProps>>
const TableCell = Cell as Component<CellProps & PartProps<'td', CellState, keyof CellProps>>
const TableHeaderCell = HeaderCell as Component<
	CellProps & PartProps<'th', CellState, keyof CellProps>
>

export type TableRootProps<Row = unknown> = TableOptions<Row> &
	PartProps<'table', StateOf<typeof table, 'root'>, keyof TableOptions<Row>>

// The primitive erases Row at runtime; a caller's columns and callbacks still use its row type.
interface GenericRoot {
	new <Row>(
		options: ComponentConstructorOptions<TableRootProps<Row>>,
	): SvelteComponent<TableRootProps<Row>>
	<Row>(internals: Parameters<Component>[0], props: TableRootProps<Row>): ReturnType<typeof Root>
}
export const TableRoot = Root as GenericRoot

export type TableBodyState<Row = unknown> = Omit<StateOf<typeof table, 'body'>, 'rows'> & {
	rows: readonly FlatRow<Row>[]
}
type BodyProps<Row> = PartProps<'tbody', TableBodyState<Row>>
interface GenericBody {
	new <Row = unknown>(
		options: ComponentConstructorOptions<BodyProps<Row>>,
	): SvelteComponent<BodyProps<Row>>
	<Row = unknown>(
		internals: Parameters<Component>[0],
		props: BodyProps<Row>,
	): ReturnType<typeof Body>
}
const TableBody = Body as GenericBody

export function createTableController() {
	return createController<TableController>()
}

export {
	TableRoot as Table,
	TableHead,
	TableBody,
	TableFoot,
	TableCol,
	TableHeaderRow,
	TablePlainRow,
	TableSpacer,
	TableColSpacer,
	TableCellSpacer,
	TableRow,
	TableCell,
	TableHeaderCell,
	TableEditor,
	TableEditError,
	TableFillHandle,
	TableResizer,
}
export type { ColumnDef, TableOptions, TableChangeDetails } from 'ui-sdk-table-core'
