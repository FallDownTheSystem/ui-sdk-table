import { createParts, type Parts } from '@ui-sdk/vue/primitive'
import { table } from '@ui-sdk-table/core'
import { tableElements } from '@ui-sdk-table/core/elements'

// Named, so that a declaration file refers to `typeof table` and does not
// write out the type of the primitive, its state and its slots, for each part.
type TableParts = Parts<typeof table, typeof tableElements>
type HeaderParts = Parts<typeof table, { cell: 'th' }>

const parts: TableParts = createParts(table, tableElements)

/**
 * The parts of the table, one for each element. Use them when the `Table`
 * component does not give the markup you need. A part must be inside a
 * `TableRoot` or a `Table`.
 */
export const TableRoot: TableParts['Root'] = parts.Root
export const TableHead: TableParts['Head'] = parts.Head
export const TableBody: TableParts['Body'] = parts.Body
export const TableFoot: TableParts['Foot'] = parts.Foot
export const TableCol: TableParts['Col'] = parts.Col
export const TableHeaderRow: TableParts['HeaderRow'] = parts.HeaderRow
export const TablePlainRow: TableParts['PlainRow'] = parts.PlainRow
export const TableSpacer: TableParts['Spacer'] = parts.Spacer
export const TableColSpacer: TableParts['ColSpacer'] = parts.ColSpacer
export const TableCellSpacer: TableParts['CellSpacer'] = parts.CellSpacer
export const TableRow: TableParts['Row'] = parts.Row
export const TableCell: TableParts['Cell'] = parts.Cell
export const TableEditor: TableParts['Editor'] = parts.Editor
export const TableEditError: TableParts['EditError'] = parts.EditError
export const TableFillHandle: TableParts['FillHandle'] = parts.FillHandle
export const TableResizer: TableParts['Resizer'] = parts.Resizer

// A slot has one element. A header cell is the same slot as a body cell, so a
// second set of parts gives it the `th` element.
export const TableHeaderCell: HeaderParts['Cell'] = createParts(table, { cell: 'th' }).Cell
