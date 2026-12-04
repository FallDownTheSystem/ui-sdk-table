import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Product = { id: string; name: string; stock: number }

const products: Product[] = [
	{ id: 'p1', name: 'Oat milk', stock: 42 },
	{ id: 'p2', name: 'Rye bread', stock: 8 },
	{ id: 'p3', name: 'Green tea', stock: 120 },
	{ id: 'p4', name: 'Dark coffee', stock: 3 },
	{ id: 'p5', name: 'Honey', stock: 27 },
	{ id: 'p6', name: 'Rice', stock: 64 },
	{ id: 'p7', name: 'Lentils', stock: 15 },
	{ id: 'p8', name: 'Olive oil', stock: 22 },
	{ id: 'p9', name: 'Sea salt', stock: 90 },
	{ id: 'p10', name: 'Oats', stock: 37 },
]

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', sortable: true },
	{ id: 'stock', header: 'In stock', sortable: true, format: 'integer' },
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
	style.textContent = `.pinned-products { max-block-size: 230px; overflow: auto } .pinned-products tr[data-sticky='top'] > * { position: sticky; inset-block-start: var(--table-sticky-offset, 0); background: Canvas }`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Product>
	table.setAttribute('aria-label', 'Products, the pinned ones on top')
	table.rows = products
	table.columns = columns
	table.stickyHeader = true
	table.rowPinning = { top: ['p4'] }
	table.addEventListener('rowpinningchange', ({ detail }) => {
		table.rowPinning = detail.value
	})
	table.renderers = {
		'col-name': ({ row, text, pinned }) => {
			const el = button(`${pinned ? '★' : '☆'} ${text}`, () =>
				table.api?.pinRow(row.id, pinned ? null : 'top'),
			)
			el.setAttribute('aria-label', `Pin ${text} to the top`)
			el.setAttribute('aria-pressed', String(!!pinned))
			return el
		},
	}

	const frame = document.createElement('div')
	frame.className = 'pinned-products'
	frame.append(table)
	host.append(frame)
}
