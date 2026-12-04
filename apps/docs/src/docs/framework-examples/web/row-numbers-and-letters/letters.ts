import { type ColumnDef, rowNumberColumn } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type City = { id: string; city: string; country: string; people: number }

const cities: City[] = [
	{ id: 'c1', city: 'Porto', country: 'Portugal', people: 232000 },
	{ id: 'c2', city: 'Ghent', country: 'Belgium', people: 265000 },
	{ id: 'c3', city: 'Tartu', country: 'Estonia', people: 97000 },
]

const columns: ColumnDef<City>[] = [
	// A column of row numbers: it stays first, and no range, copy or export holds it.
	rowNumberColumn<City>(),
	{ id: 'city', header: 'City' },
	{ id: 'country', header: 'Country' },
	{ id: 'people', header: 'People', format: 'integer' },
]

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<City>
	table.setAttribute('aria-label', 'Cities')
	table.rows = cities
	table.columns = columns
	table.columnLetters = true
	table.cellSelection = true

	host.append(table)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		const cells = view.cellSelection
		status.textContent = cells ? `${cells.rows} by ${cells.columns} cells` : 'Nothing selected'
	}
	update()
	return api.subscribe(update)
}
