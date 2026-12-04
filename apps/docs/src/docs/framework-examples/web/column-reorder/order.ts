import type { ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Planet = { id: string; name: string; moons: number; day: number; year: number }

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons', format: 'integer' },
	{ id: 'day', header: 'Day, hours', format: 'decimal' },
	{ id: 'year', header: 'Year, days', format: 'integer' },
]

const planets: Planet[] = [
	{ id: 'p1', name: 'Mercury', moons: 0, day: 4222.6, year: 88 },
	{ id: 'p2', name: 'Venus', moons: 0, day: 2802, year: 225 },
	{ id: 'p3', name: 'Earth', moons: 1, day: 24, year: 365 },
	{ id: 'p4', name: 'Mars', moons: 2, day: 24.7, year: 687 },
]

// The whole header cell is the grip; a header that is picked up has data-moving.
const styles = `
.web-column-reorder th[data-slot='table-cell'] { cursor: grab; user-select: none; }
.web-column-reorder th[data-moving] { outline: 2px dashed Highlight; outline-offset: -2px; }
.web-column-reorder th[data-grabbed] { cursor: grabbing; background: color-mix(in oklab, Highlight 15%, Canvas); }
`

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = styles
	const frame = document.createElement('div')
	frame.className = 'web-column-reorder'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Planet>
	table.setAttribute('aria-label', 'Planets')
	table.rows = planets
	table.columns = columns
	table.reorderable = true
	// Empty until a person moves a column: then it holds every id in its place.
	table.columnOrder = []
	const status = document.createElement('p')
	status.dataset.testid = 'order'
	status.textContent = 'Order: as defined'
	table.addEventListener('columnorderchange', ({ detail }) => {
		table.columnOrder = detail.value
		status.textContent = `Order: ${detail.value.join(', ')}`
	})
	frame.append(table, status)
	host.append(style, frame)
}
