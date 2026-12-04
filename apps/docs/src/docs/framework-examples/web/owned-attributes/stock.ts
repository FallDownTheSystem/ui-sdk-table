import { callerAttrs, type ColumnDef } from '@ui-sdk-table/core'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Item = { id: string; name: string; stock: number }

const items: Item[] = [
	{ id: 'i1', name: 'Desk lamp', stock: 14 },
	{ id: 'i2', name: 'Office chair', stock: 2 },
	{ id: 'i3', name: 'Monitor arm', stock: 9 },
	{ id: 'i4', name: 'Footrest', stock: 1 },
	{ id: 'i5', name: 'Cable tray', stock: 23 },
]

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'stock', header: 'In stock', format: 'integer' },
]

// A cell with little stock asks for a class and a label, and tries to look selected.
const lowStock = {
	class: 'low',
	'aria-label': 'Low stock',
	'aria-selected': 'true',
	'data-selected': '',
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = `@scope (.web-owned-stock) {
		td.low {color: light-dark(darkred, #f08a8a); font-weight: 600;}
		[data-selected] {outline: 2px solid royalblue;}
	}`
	const wrap = document.createElement('div')
	wrap.className = 'web-owned-stock'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Item>
	table.setAttribute('aria-label', 'Stock of the store')
	table.rows = items
	table.columns = columns
	table.cellAttrs = (context: CellAttrsContext<Item>) =>
		context.kind === 'cell' && context.column.id === 'stock' && Number(context.value) < 5
			? lowStock
			: undefined
	// The table passes every answer through `callerAttrs`: these are the names that reach the cell.
	const kept = document.createElement('p')
	kept.dataset.testid = 'kept'
	kept.textContent = `Kept: ${Object.keys(callerAttrs(lowStock) ?? {}).join(', ')}`
	wrap.append(style, table, kept)
	host.append(wrap)
}
