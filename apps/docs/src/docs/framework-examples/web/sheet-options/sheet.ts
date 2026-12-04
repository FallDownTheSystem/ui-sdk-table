import { type ColumnDef, applyEdits } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Item = { id: string; name: string; price: number; stock: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'stock', header: 'Stock', format: 'integer' },
]

const rows: Item[] = [
	{ id: 'i1', name: 'Notebook', price: 4.5, stock: 120 },
	{ id: 'i2', name: 'Pencil', price: 0.8, stock: 640 },
	{ id: 'i3', name: 'Eraser', price: 1.2, stock: 310 },
	{ id: 'i4', name: 'Ruler', price: 2.3, stock: 95 },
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
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Item>
	table.setAttribute('aria-label', 'Stock of the shop')
	table.rows = rows
	table.columns = columns
	table.sheet = true
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
	})
	const undo = button('Undo', () => table.api?.undo())
	const redo = button('Redo', () => table.api?.redo())
	host.append(undo, redo)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		undo.disabled = !view.canUndo
		redo.disabled = !view.canRedo
	}
	update()
	return api.subscribe(update)
}
