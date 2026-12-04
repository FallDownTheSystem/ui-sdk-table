import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Reading = { id: string; number: number; sensor: string; value: number }

const SENSORS = ['North', 'East', 'South', 'West']
const readings: Reading[] = Array.from({ length: 10_000 }, (_, index) => ({
	id: `r${index + 1}`,
	number: index + 1,
	sensor: SENSORS[index % SENSORS.length] ?? '',
	value: (index * 7919) % 1000,
}))

const columns: ColumnDef<Reading>[] = [
	{ id: 'number', header: 'Row', format: 'integer' },
	{ id: 'sensor', header: 'Sensor' },
	{ id: 'value', header: 'Value', format: 'integer' },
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
	style.textContent = `
.window-readings { block-size: 280px; overflow: auto }
.window-readings ui-reference-table { border-collapse: collapse }
.window-readings [data-slot='table-row'] { block-size: var(--table-row-height) }
.window-readings [data-slot='table-spacer'], .window-readings [data-slot='table-spacer'] > td {
	block-size: var(--table-spacer-size); padding: 0; border: 0
}
.window-readings tr[data-sticky='top'] > * { position: sticky; inset-block-start: var(--table-sticky-offset, 0); background: Canvas }
`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Reading>
	table.setAttribute('aria-label', 'Ten thousand readings')
	table.rows = readings
	table.columns = columns
	table.rowWindow = true
	table.rowHeight = 35
	table.stickyHeader = true

	const frame = document.createElement('div')
	frame.className = 'window-readings'
	frame.append(table)
	host.append(
		button('Row 5,000', () => table.api?.scrollToRow('r5000', 'center')),
		button('First row', () => table.api?.scrollToRow('r1', 'start')),
		frame,
	)
}
