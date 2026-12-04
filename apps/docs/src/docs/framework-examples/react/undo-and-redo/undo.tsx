'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const initialRows: Room[] = [
	{ id: 'r1', room: 'Oak', seats: 8 },
	{ id: 'r2', room: 'Pine', seats: 12 },
	{ id: 'r3', room: 'Birch', seats: 4 },
]

export default function Undo() {
	const [rows, setRows] = useState<Room[]>(initialRows)
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const [last, setLast] = useState('Nothing yet.')
	const history = view && controller.getHistory()
	const steps = history ? `Step ${history.position} of ${history.entries.length}` : ''
	function addSeat() {
		for (const row of rows) void controller.editCell(row.id, 'seats', row.seats + 1)
	}
	return (
		<>
			<div>
				<Button onClick={() => addSeat()}>Add a seat</Button>
				<Button disabled={!view?.canUndo} onClick={() => controller.undo()}>
					Undo
				</Button>
				<Button disabled={!view?.canRedo} onClick={() => controller.redo()}>
					Redo
				</Button>
			</div>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Meeting rooms"
				controller={controller}
				editable
				history
				onCellEdit={(edits, details) => {
					setRows((current) => applyEdits(current, edits))
					setLast(
						`${details.reason}: ${edits.map((edit) => `${edit.row.room} ${String(edit.value)}`).join(', ')}`,
					)
				}}
			/>
			<p role="status">
				{steps}. Last report: {last}
			</p>
		</>
	)
}
