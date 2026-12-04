import { createController, type PropsOf, type StateOf } from '@ui-sdk/core'
import { createParts, type PartProps, type Parts } from '@ui-sdk/svelte/primitive'
import type { Component, ComponentConstructorOptions, SvelteComponent } from 'svelte'
import {
	table,
	type FlatRow,
	type TableApi,
	type TableController,
	type TableOptions,
} from '@ui-sdk-table/core'
import { tableElements } from '@ui-sdk-table/core/elements'

// Named, so that a declaration file refers to `typeof table` and does not
// write out the type of the primitive, its state and its slots, for each part.
type TableParts = Parts<typeof table, typeof tableElements>
type HeaderParts = Parts<typeof table, { cell: 'th' }>

const parts: TableParts = createParts(table, tableElements)
const Root: TableParts['Root'] = parts.Root
const TableHead: TableParts['Head'] = parts.Head
const Body: TableParts['Body'] = parts.Body
const TableFoot: TableParts['Foot'] = parts.Foot
const TableCol: TableParts['Col'] = parts.Col
const TableHeaderRow: TableParts['HeaderRow'] = parts.HeaderRow
const TablePlainRow: TableParts['PlainRow'] = parts.PlainRow
const TableSpacer: TableParts['Spacer'] = parts.Spacer
const TableColSpacer: TableParts['ColSpacer'] = parts.ColSpacer
const TableCellSpacer: TableParts['CellSpacer'] = parts.CellSpacer
const Row: TableParts['Row'] = parts.Row
const Cell: TableParts['Cell'] = parts.Cell
const TableEditor: TableParts['Editor'] = parts.Editor
const TableEditError: TableParts['EditError'] = parts.EditError
const TableFillHandle: TableParts['FillHandle'] = parts.FillHandle
const TableResizer: TableParts['Resizer'] = parts.Resizer

const HeaderCell: HeaderParts['Cell'] = createParts(table, { cell: 'th' }).Cell

type RowState = { selected: boolean; expanded: boolean; expandable: boolean; level: number }
type CellState = {
	format: ReturnType<TableApi['formatAt']>
	totalFormats: ReturnType<TableApi['totalFormatsAt']>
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
export type { ColumnDef, TableOptions, TableChangeDetails } from '@ui-sdk-table/core'
