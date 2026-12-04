import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type City = { id: string; name: string; country: string; people: number; area: number }

const cities: City[] = [
	{ id: 'c1', name: 'Lisbon', country: 'Portugal', people: 545000, area: 100 },
	{ id: 'c2', name: 'Vienna', country: 'Austria', people: 1982000, area: 415 },
	{ id: 'c3', name: 'Oslo', country: 'Norway', people: 709000, area: 454 },
]

const columns: ColumnDef<City>[] = [
	// A city has no name to hide: the column stays.
	{ id: 'name', header: 'City', width: 140, hideable: false },
	{ id: 'country', header: 'Country', width: 140 },
	{ id: 'people', header: 'People', width: 130, format: 'integer' },
	{ id: 'area', header: 'Area, km²', width: 130, format: 'integer' },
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
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<City>
	table.setAttribute('aria-label', 'Cities')
	table.rows = cities
	table.columns = columns
	table.resizable = true
	table.reorderable = true
	table.columnVisibility = {}
	table.columnPinning = {}
	table.addEventListener('columnvisibilitychange', ({ detail }) => {
		table.columnVisibility = detail.value
	})
	table.addEventListener('columnpinningchange', ({ detail }) => {
		table.columnPinning = detail.value
	})
	const country = button('Hide the country', () => table.api?.toggleColumnVisibility('country'))
	const city = button('Pin the city', () =>
		table.api?.pinColumn('name', table.columnPinning?.start?.includes('name') ? null : 'start'),
	)
	host.append(
		country,
		city,
		button('Reset the widths', () => table.api?.resetColumnWidths()),
	)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		country.textContent = `${table.columnVisibility?.country === false ? 'Show' : 'Hide'} the country`
		city.textContent = `${table.columnPinning?.start?.includes('name') ? 'Free' : 'Pin'} the city`
	}
	update()
	return api.subscribe(update)
}
