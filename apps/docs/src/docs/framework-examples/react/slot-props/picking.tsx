'use client'

import { usePart, usePrimitive } from '@ui-sdk/react/primitive'
import { useMemo, useSyncExternalStore } from 'react'
import {
	cellProps,
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
	type DataLayoutRow,
	type PartState,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/react'

type Pick = { id: string; item: string; qty: number }

const picks: Pick[] = [
	{ id: 'p1', item: 'Desk lamp', qty: 2 },
	{ id: 'p2', item: 'Office chair', qty: 1 },
	{ id: 'p3', item: 'Monitor arm', qty: 4 },
	{ id: 'p4', item: 'Cable tray', qty: 6 },
	{ id: 'p5', item: 'Footrest', qty: 3 },
]

const columns: ColumnDef[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'status', header: 'Status', value: () => '' },
]

const styles = `.picking tr[data-selected] { background: light-dark(#e8f5e9, #1a3a2a); } .picking label { display: inline-flex; align-items: center; gap: 6px; }`

export default function Picking() {
	const handle = usePrimitive(table, { rows: picks, columns, selection: 'multiple' })
	const snapshot = useMemo(() => structureSnapshot(handle.instance), [handle.instance])
	useSyncExternalStore(handle.instance.subscribe, snapshot, snapshot)
	const api = handle.api
	const layout = tableLayout(api)
	const rows = layout.body.filter((row): row is DataLayoutRow => row.kind === 'row')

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
								{cell.column.header}
							</TableHeaderCell>
						))}
					</TableHeaderRow>
				))}
			</TableHead>
			<TableBody>
				{rows.map((row) => (
					// The states come from the parts, so a new selection renders the row and no other.
					<TableRow key={row.key} value={row.value} index={row.index}>
						{(rowState: PartState) =>
							row.cells.map((cell) => (
								<TableCell key={cell.key} value={cell.value} row={cell.row} col={cell.col}>
									{(cellState: PartState) => {
										const props = cellProps(api, row, cell, rowState, cellState)
										if (cell.column.id !== 'status') return props.text
										return (
											<label>
												<input
													type="checkbox"
													checked={props.selected}
													onChange={() => props.toggleSelected()}
												/>{' '}
												{props.selected ? 'Picked' : 'Waiting'}
											</label>
										)
									}}
								</TableCell>
							))
						}
					</TableRow>
				))}
			</TableBody>
		</>
	)
	return (
		<div className="picking">
			<style>{styles}</style>
			{usePart(handle, 'root', {}, { 'aria-label': 'Picking list', children: content }, 'table')}
		</div>
	)
}
