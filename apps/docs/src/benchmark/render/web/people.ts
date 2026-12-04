import { applyEdits } from 'ui-sdk-table-core'
import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'
import { columns, LABEL, people, ROW_HEIGHT, type Person } from '../scenario'

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Person>
	table.setAttribute('aria-label', LABEL)
	table.rows = people
	table.columns = columns
	table.rowHeight = ROW_HEIGHT
	table.rowWindow = true
	table.stickyHeader = true
	table.editable = true
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
	})

	const frame = document.createElement('div')
	frame.className = 'scroller render-frame'
	frame.append(table)
	host.append(frame)
	return () => frame.remove()
}
