'use client'

import { createController, type StateOf } from '@ui-sdk/core'
import { createParts, type PartProps, type Parts } from '@ui-sdk/react/primitive'
import { table, type FlatRow, type TableController, type TableOptions } from '@ui-sdk-table/core'
import { tableElements } from '@ui-sdk-table/core/elements'

export function createTableController() {
	return createController<TableController>()
}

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
const TableRow: TableParts['Row'] = parts.Row
const TableCell: TableParts['Cell'] = parts.Cell
const TableEditor: TableParts['Editor'] = parts.Editor
const TableEditError: TableParts['EditError'] = parts.EditError
const TableFillHandle: TableParts['FillHandle'] = parts.FillHandle
const TableResizer: TableParts['Resizer'] = parts.Resizer

// Headers and body cells share the primitive's cell slot, but not their native tag.
const TableHeaderCell: HeaderParts['Cell'] = createParts(table, { cell: 'th' }).Cell

export type TableBodyState<Row = unknown> = Omit<StateOf<typeof table, 'body'>, 'rows'> & {
	rows: readonly FlatRow<Row>[]
}
const TableBody = Body as <Row = unknown>(
	props: PartProps<'tbody', TableBodyState<Row>>,
) => ReturnType<typeof Body>

export type TableRootProps<Row = unknown> = TableOptions<Row> &
	Omit<Parameters<typeof Root>[0], keyof TableOptions>
// The renderer erases the row type; rows, column accessors and callbacks must agree at the call site.
const TableRoot = Root as <Row>(props: TableRootProps<Row>) => ReturnType<typeof Root>

export {
	TableRoot,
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
export type { ColumnDef, TableOptions, TableChangeDetails, SortRule } from '@ui-sdk-table/core'
