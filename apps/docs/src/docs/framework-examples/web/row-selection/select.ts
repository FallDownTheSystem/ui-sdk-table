import '@ui-sdk/web/checkbox'
import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Mail = { id: string; from: string; subject: string; locked: boolean }

const mails: Mail[] = [
	{ id: 'm1', from: 'Ada', subject: 'The plan for May', locked: false },
	{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', locked: true },
	{ id: 'm3', from: 'Maya', subject: 'Photos of the trip', locked: false },
	{ id: 'm4', from: 'Leo', subject: 'Lunch on Friday?', locked: false },
]

const columns: ColumnDef<Mail>[] = [
	// A lead column stays first, and holds the checkbox of its row.
	{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
	{ id: 'from', header: 'From' },
	{ id: 'subject', header: 'Subject' },
]

// A locked mail cannot be picked.
const canSelect = (mail: Mail) => !mail.locked

const check = 'M3.5 8.5 6.5 11.5 12.5 4.5'

function picker(label: string) {
	const box = document.createElement('ui-checkbox')
	box.setAttribute('aria-label', label)
	const indicator = document.createElement('ui-checkbox-indicator')
	indicator.innerHTML = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${check}" /></svg>`
	box.append(indicator)
	return box
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Mail>
	table.setAttribute('aria-label', 'Inbox')
	table.rows = mails
	table.columns = columns
	table.canSelect = canSelect
	table.selection = 'multiple'
	table.selected = []
	table.addEventListener('selectedchange', ({ detail }) => {
		table.selected = detail.value
	})
	const all = picker('Pick every mail')
	const headerMark = all.querySelector('path')
	all.addEventListener('checkedchange', ({ detail }) =>
		detail.value === true ? table.api?.selectAll() : table.api?.clearSelection(),
	)
	// Keep the same focus target when activating a cell causes its renderer to run again.
	const rowPickers = new WeakMap<Mail, ReturnType<typeof picker>>()
	table.renderers = {
		'header-pick': () => all,
		'col-pick': ({ row, selected, toggleSelected }) => {
			if (!canSelect(row)) return null
			let field = rowPickers.get(row)
			if (!field) {
				field = picker(`Pick the mail from ${row.from}`)
				field.addEventListener('checkedchange', () => toggleSelected())
				rowPickers.set(row, field)
			}
			field.checked = selected
			return field
		},
	}
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		const count = view.selected.length
		const mixed = count > 0 && count < view.selectable.length
		all.checked = mixed ? 'indeterminate' : count > 0
		headerMark?.setAttribute('d', mixed ? 'M4 8h8' : check)
		status.textContent = `${count} picked`
	}
	update()
	return api.subscribe(update)
}
