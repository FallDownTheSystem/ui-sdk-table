import { type ColumnDef, applyEdits } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

const rows: Region[] = [
	{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
	{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
	{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
	{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
	{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
]

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Region>
	table.setAttribute('aria-label', 'Shipments by week')
	table.rows = rows
	table.columns = columns
	table.cellSelection = true
	table.editable = true

	const label = document.createElement('label')
	label.style.cssText = 'display: grid; gap: 4px; font-size: 13px'
	label.append('Rows from a spreadsheet')
	const box = document.createElement('textarea')
	box.readOnly = true
	box.rows = 2
	box.value = sheetText
	box.style.cssText = 'font: 13px/1.5 ui-monospace, monospace; inline-size: 14em; resize: none'
	label.append(box)

	const status = document.createElement('p')
	status.textContent = 'Last report: Nothing pasted yet.'
	// A paste is one report with the reason `paste`, whatever its size.
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
		status.textContent = `Last report: ${detail.reason}: ${detail.value.length} cells`
	})

	host.append(table, label, status)
}
