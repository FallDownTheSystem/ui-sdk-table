import { applyEdits } from '@ui-sdk-table/core'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'
import { people, sceneProps, type Person } from '../scenario'

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Person>
	// The name is an attribute of the element; the rest of the scene are its properties.
	const { 'aria-label': label, ...properties } = sceneProps
	const typed: Partial<ReferenceTableElement<Person>> = { ...properties, rows: people }
	table.setAttribute('aria-label', label)
	Object.assign(table, typed)
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
	})

	const frame = document.createElement('div')
	frame.className = 'scroller render-frame'
	frame.append(table)
	host.append(frame)
	return () => frame.remove()
}
