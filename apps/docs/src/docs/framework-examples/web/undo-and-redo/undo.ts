import { type ColumnDef, applyEdits } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const rows: Room[] = [
	{ id: 'r1', room: 'Oak', seats: 8 },
	{ id: 'r2', room: 'Pine', seats: 12 },
	{ id: 'r3', room: 'Birch', seats: 4 },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Room>
	table.setAttribute('aria-label', 'Meeting rooms')
	table.rows = rows
	table.columns = columns
	table.editable = true
	table.history = true
	let last = 'Nothing yet.'
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
		last = `${detail.reason}: ${detail.value.map((edit) => `${edit.row.room} ${String(edit.value)}`).join(', ')}`
		update()
	})
	const actions = document.createElement('div')
	actions.className = 'history-actions'
	actions.append(
		button('Add a seat', () => {
			for (const row of table.rows ?? []) void table.api?.editCell(row.id, 'seats', row.seats + 1)
		}),
	)
	const undo = button('Undo', () => table.api?.undo())
	const redo = button('Redo', () => table.api?.redo())
	actions.append(undo, redo)
	host.append(actions)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		undo.disabled = !view.canUndo
		redo.disabled = !view.canRedo
		const history = table.api?.getHistory()
		if (history)
			status.textContent = `Step ${history.position} of ${history.entries.length}. Last report: ${last}`
	}
	update()
	return api.subscribe(update)
}
