import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal, onSettled } from 'solid-js'
import {
	applyEdits,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
	type TableView,
} from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

export default function HistoryUndo() {
	const [rows, setRows] = createSignal<Room[]>([
		{ id: 'r1', room: 'Oak', seats: 8 },
		{ id: 'r2', room: 'Pine', seats: 12 },
		{ id: 'r3', room: 'Birch', seats: 4 },
	])
	const [last, setLast] = createSignal('Nothing yet.')

	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	// The steps are no state of the view, so they are read again when the view changes.
	const steps = createMemo(() => {
		if (!view()) return ''
		const { entries, position } = controller.getHistory()
		return `Step ${position} of ${entries.length}`
	})

	// An undo comes as an edit with the reason `undo`: `applyEdits` needs no other code for it.
	function onCellEdit(edits: readonly CellEdit<Room>[], details: TableEditDetails) {
		setRows((current) => applyEdits(current, edits))
		setLast(
			`${details.reason}: ${edits.map((edit) => `${edit.row.room} ${String(edit.value)}`).join(', ')}`,
		)
	}

	function addSeat() {
		for (const row of rows()) void controller.editCell(row.id, 'seats', row.seats + 1)
	}

	return (
		<>
			<div>
				<Button onClick={addSeat}>Add a seat</Button>
				<Button disabled={!view()?.canUndo} onClick={() => controller.undo()}>
					Undo
				</Button>
				<Button disabled={!view()?.canRedo} onClick={() => controller.redo()}>
					Redo
				</Button>
			</div>
			<Table
				rows={rows()}
				columns={columns}
				controller={controller}
				editable
				history
				aria-label="Meeting rooms"
				onCellEdit={onCellEdit}
			/>
			<p role="status">
				{steps()}. Last report: {last()}
			</p>
		</>
	)
}
