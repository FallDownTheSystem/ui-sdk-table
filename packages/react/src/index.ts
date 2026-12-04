'use client'

import { createController, type StateOf } from '@ui-sdk/core'
import { createParts, type PartProps } from '@ui-sdk/react/primitive'
import { table, type FlatRow, type TableController, type TableOptions } from 'ui-sdk-table-core'
import { tableElements } from 'ui-sdk-table-core/elements'

export function createTableController() {
	return createController<TableController>()
}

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
	Row: TableRow,
	Cell: TableCell,
	Editor: TableEditor,
	EditError: TableEditError,
	FillHandle: TableFillHandle,
	Resizer: TableResizer,
} = createParts(table, tableElements)

// Headers and body cells share the primitive's cell slot, but not their native tag.
const { Cell: TableHeaderCell } = createParts(table, { cell: 'th' })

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
export type { ColumnDef, TableOptions, TableChangeDetails, SortRule } from 'ui-sdk-table-core'
