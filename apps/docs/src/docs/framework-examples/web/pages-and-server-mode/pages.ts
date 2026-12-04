import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Invoice = { id: string; number: string; client: string; amount: number }

const CLIENTS = ['Northway', 'Sola', 'Arc', 'Brightline', 'Kestrel']
const invoices: Invoice[] = Array.from({ length: 23 }, (_, index) => ({
	id: `i${index + 1}`,
	number: `INV-${String(1001 + index)}`,
	client: CLIENTS[index % CLIENTS.length] ?? '',
	amount: 400 + ((index * 137) % 900),
}))

const columns: ColumnDef<Invoice>[] = [
	{ id: 'number', header: 'Invoice' },
	{ id: 'client', header: 'Client', sortable: true },
	{ id: 'amount', header: 'Amount', sortable: true, format: 'integer' },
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
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Invoice>
	table.setAttribute('aria-label', 'Invoices')
	table.rows = invoices
	table.columns = columns
	table.page = { page: 1, pageSize: 5 }
	table.addEventListener('pagechange', ({ detail }) => {
		table.page = detail.value
	})

	host.append(table)
	const nav = document.createElement('nav')
	nav.setAttribute('aria-label', 'Pages of the invoices')
	const previous = button('Previous', () => table.api?.previousPage())
	const next = button('Next', () => table.api?.nextPage())
	const links = Array.from({ length: table.api?.getView().pageCount ?? 1 }, (_, i) =>
		button(String(i + 1), () => table.api?.setPage(i + 1)),
	)
	nav.append(previous, ...links, next)
	host.append(nav)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		previous.disabled = view.page <= 1
		next.disabled = view.page >= view.pageCount
		links.forEach((link, i) => {
			if (i + 1 === view.page) link.setAttribute('aria-current', 'page')
			else link.removeAttribute('aria-current')
		})
		status.textContent = `Page ${view.page} of ${view.pageCount}, ${view.rowCount} invoices`
	}
	update()
	return api.subscribe(update)
}
