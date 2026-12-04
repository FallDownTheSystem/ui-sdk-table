import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Trip = { id: string; city: string; nights: number; cost: number }

const trips: Trip[] = [
	{ id: 't1', city: 'Lisbon', nights: 3, cost: 420 },
	{ id: 't2', city: 'Vienna', nights: 2, cost: 380 },
	{ id: 't3', city: 'Krakow', nights: 4, cost: 310 },
]

const columns: ColumnDef<Trip>[] = [
	{ id: 'city', header: 'City' },
	{ id: 'nights', header: 'Nights', format: 'integer', aggregate: 'sum' },
	{ id: 'cost', header: 'Cost', format: 'integer', aggregate: 'sum' },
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
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Trip>
	table.setAttribute('aria-label', 'Trips of the year')
	table.rows = trips
	table.columns = columns
	table.columnAggregates = {}
	table.addEventListener('columnaggregateschange', ({ detail }) => {
		table.columnAggregates = detail.value
	})
	table.renderers = {
		foot: ({ column, text, aggregate, setAggregate }) => {
			if (!aggregate) return null
			const group = document.createElement('span')
			group.append(text)
			for (const name of ['sum', 'mean', 'max'] as const) {
				const el = button(name, () => setAggregate(name))
				el.setAttribute('aria-label', `${name} of ${column.header}`)
				el.setAttribute('aria-pressed', String(name === aggregate))
				group.append(el)
			}
			return group
		},
	}

	host.append(table)
}
