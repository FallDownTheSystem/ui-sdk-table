import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Order = { id: string; customer: string; city: string; total: number }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', city: 'Oslo', total: 1240 },
	{ id: 'o2', customer: 'Sola', city: 'Seville', total: 860.5 },
	{ id: 'o3', customer: 'Arc', city: 'Lyon', total: 2310 },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer', sortable: true },
	{ id: 'city', header: 'City' },
	{ id: 'total', header: 'Total', format: 'decimal', aggregate: 'sum' },
	// The id is for the screen only.
	{ id: 'id', header: 'Id', exportable: false },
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
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Order>
	table.setAttribute('aria-label', 'Orders to export')
	table.rows = orders
	table.columns = columns
	table.locale = 'en-US'

	host.append(table)
	const csv = document.createElement('pre')
	csv.dataset.testid = 'csv'
	csv.hidden = true
	host.append(csv)
	async function preview() {
		const api = table.api
		if (!api) return
		const { toCsv } = await import('@ui-sdk-table/core/export')
		csv.textContent = toCsv(api.exportData({ totals: true }))
		csv.hidden = false
	}
	async function download() {
		const api = table.api
		if (!api) return
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		await downloadXlsx(api.exportData(), 'orders')
	}
	host.prepend(
		button('Show the CSV', () => {
			void preview()
		}),
		button('Download Excel', () => {
			void download()
		}),
	)
}
