import { type ColumnDef, type CellEdit, cellKey, sameValue, applyEdits } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Shift = { id: string; person: string; day: string; hours: number; note: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'person', header: 'Person', editable: false },
	{ id: 'day', header: 'Day' },
	{ id: 'hours', header: 'Hours', format: 'decimal', numberKeyboard: true },
	{ id: 'note', header: 'Note' },
]

// The rows are yours. The draft holds the edits until Save.
const rows: Shift[] = [
	{ id: 's1', person: 'Kofi', day: 'Monday', hours: 8, note: '' },
	{ id: 's2', person: 'Ines', day: 'Tuesday', hours: 6.5, note: 'Late start' },
	{ id: 's3', person: 'Tomas', day: 'Friday', hours: 4, note: '' },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	const style = document.createElement('style')
	style.textContent = `ui-reference-table[data-entry] td[data-editable] { cursor: text; box-shadow: inset 0 -1px GrayText } ui-reference-table td[data-changed] { background: light-dark(#fef9c3, #453817); color: light-dark(#422006, #fde68a) }`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Shift>
	table.setAttribute('aria-label', 'Shifts')
	table.rows = rows
	table.columns = columns
	let saved = rows
	const changes = new Map<string, CellEdit<Shift>>()
	table.cellAttrs = (cell) =>
		cell.kind === 'cell' && changes.has(cellKey(cell.node.id, cell.column.id))
			? { 'data-changed': '' }
			: undefined
	const edit = button('Edit', () => {
		table.entry = true
		update()
	})
	const save = button('Save', () => {
		saved = applyEdits(saved, [...changes.values()])
		status.textContent = `Saved ${changes.size} ${changes.size === 1 ? 'cell' : 'cells'}.`
		finish()
	})
	const cancel = button('Cancel', finish)
	const count = document.createElement('span')
	function finish() {
		changes.clear()
		table.rows = saved
		table.entry = false
		update()
	}
	function update() {
		edit.hidden = !!table.entry
		save.hidden = cancel.hidden = count.hidden = !table.entry
		count.textContent = `${changes.size} changed`
	}
	table.addEventListener('celledit', ({ detail }) => {
		for (const edit of detail.value) {
			const key = cellKey(edit.rowId, edit.columnId)
			const first = changes.get(key) ?? edit
			if (sameValue(edit.value, first.previous)) changes.delete(key)
			else changes.set(key, { ...first, value: edit.value })
		}
		table.rows = applyEdits(saved, [...changes.values()])
		update()
	})
	host.append(edit, save, cancel, count)
	update()
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	status.textContent = 'Nothing saved yet.'
	host.append(table)
}
