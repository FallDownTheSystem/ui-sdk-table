import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Order = { id: string; customer: string; state: string; note: string }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', state: 'Paid', note: '' },
	{ id: 'o2', customer: 'Sola', state: 'Late', note: 'Ten days late. Send a reminder today.' },
	{ id: 'o3', customer: 'Arc', state: 'Open', note: 'Waits for the signed contract.' },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer' },
	{ id: 'state', header: 'State' },
]

// A paid order has nothing more to say. Pass the same function at each render.
const hasDetail = (order: Order) => order.state !== 'Paid'

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Order>
	table.setAttribute('aria-label', 'Orders with notes')
	table.rows = orders
	table.columns = columns
	table.hasDetail = hasDetail
	table.expanded = []
	table.addEventListener('expandedchange', ({ detail }) => {
		table.expanded = detail.value
	})
	table.renderers = {
		'col-customer': ({ text, expandable, expanded, toggleExpanded }) => {
			if (!expandable) return text
			const el = button(`${expanded ? '▾' : '▸'} ${text}`, toggleExpanded)
			el.setAttribute('aria-label', `Note of ${text}`)
			el.setAttribute('aria-expanded', String(expanded))
			return el
		},
		detail: ({ row }) => row.note,
	}

	host.append(table)
}
