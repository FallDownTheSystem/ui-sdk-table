'use client'

import { usePart, usePrimitive } from '@ui-sdk/react/primitive'
import { useMemo, useSyncExternalStore } from 'react'
import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/react'

type Fruit = { id: string; name: string; price: number }

const fruit: Fruit[] = [
	{ id: 'apples', name: 'Apples', price: 2.4 },
	{ id: 'cherries', name: 'Cherries', price: 9.5 },
	{ id: 'figs', name: 'Figs', price: 6.8 },
	{ id: 'pears', name: 'Pears', price: 3.1 },
	{ id: 'plums', name: 'Plums', price: 4.25 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Fruit', sortable: true },
	{ id: 'price', header: 'Price per kg', format: 'decimal', sortable: true },
]

export default function Plan() {
	// The renderer owns the primitive, so it has the api that `tableLayout` reads.
	const handle = usePrimitive(table, { rows: fruit, columns })
	// A new array only when the rows or the columns changed: a sort, not a focus move.
	const snapshot = useMemo(() => structureSnapshot(handle.instance), [handle.instance])
	useSyncExternalStore(handle.instance.subscribe, snapshot, snapshot)
	const api = handle.api
	const layout = tableLayout(api)

	const content = (
		<>
			<TableHead>
				{layout.head.map((row) => (
					<TableHeaderRow key={row.key} value={row.value} index={row.index}>
						{row.cells.map((cell) => (
							<TableHeaderCell
								key={cell.key}
								value={cell.value}
								row={cell.row}
								col={cell.col}
								header
							>
								<button
									type="button"
									onClick={(event) => api.toggleSort(cell.column.id, { event: event.nativeEvent })}
								>
									{cell.column.header}
								</button>
							</TableHeaderCell>
						))}
					</TableHeaderRow>
				))}
			</TableHead>
			<TableBody>
				{/* This table has no groups, detail rows or row window: each body row is a data row. */}
				{layout.body.map((row) =>
					row.kind === 'row' ? (
						<TableRow key={row.key} value={row.value} index={row.index}>
							{row.cells.map((cell) => (
								<TableCell key={cell.key} value={cell.value} row={cell.row} col={cell.col}>
									{api.text(row.node.row, cell.column, row.flat.id)}
								</TableCell>
							))}
						</TableRow>
					) : null,
				)}
			</TableBody>
		</>
	)
	return usePart(handle, 'root', {}, { 'aria-label': 'Fruit prices', children: content }, 'table')
}
