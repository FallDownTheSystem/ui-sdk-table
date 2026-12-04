import { createParts } from '@ui-sdk/web'
import {
	cellProps,
	table,
	tableLayout,
	type ColumnDef,
	type DataLayoutRow,
} from '@ui-sdk-table/core'

type Pick = { id: string; item: string; qty: number }

const picks: Pick[] = [
	{ id: 'p1', item: 'Desk lamp', qty: 2 },
	{ id: 'p2', item: 'Office chair', qty: 1 },
	{ id: 'p3', item: 'Monitor arm', qty: 4 },
	{ id: 'p4', item: 'Cable tray', qty: 6 },
	{ id: 'p5', item: 'Footrest', qty: 3 },
]

const columns: ColumnDef[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'status', header: 'Status', value: () => '' },
]

type Part = HTMLElement & Record<string, unknown>
const part = (tag: string, props: Record<string, unknown>) =>
	Object.assign(document.createElement(tag), props) as Part

function definePickingTable() {
	createParts(table, {
		root: { tag: 'picking-table', display: 'table', render: renderPicking },
		head: { tag: 'picking-table-head', display: 'table-header-group' },
		body: { tag: 'picking-table-body', display: 'table-row-group' },
		'header-row': { tag: 'picking-table-header-row', display: 'table-row' },
		row: { tag: 'picking-table-row', display: 'table-row' },
		cell: { tag: 'picking-table-cell', display: 'table-cell' },
	})
}

function renderPicking(el: HTMLElement, instance: ReturnType<typeof table>) {
	const api = instance.api
	const head = part('picking-table-head', {})
	const body = part('picking-table-body', {})
	el.replaceChildren(head, body)
	const layout = tableLayout(api)
	for (const row of layout.head) {
		const tr = part('picking-table-header-row', { value: row.value, index: row.index })
		for (const cell of row.cells) {
			const th = part('picking-table-cell', {
				value: cell.value,
				row: cell.row,
				col: cell.col,
				header: true,
			})
			th.textContent = cell.column.header ?? cell.column.id
			tr.append(th)
		}
		head.append(tr)
	}
	// This table never sorts or filters: the rows stay, and only their content follows the state.
	const rows = layout.body.filter((row): row is DataLayoutRow => row.kind === 'row')
	// Each cell gets its elements once; a draw sets the text, the box and the word from `cellProps`.
	const fills = rows.flatMap((row) => {
		const tr = part('picking-table-row', { value: row.value, index: row.index })
		body.append(tr)
		return row.cells.map((cell) => {
			const td = part('picking-table-cell', { value: cell.value, row: cell.row, col: cell.col })
			tr.append(td)
			// Without parts that render on their own, read the state of the row from the api.
			const props = () => cellProps(api, row, cell, { selected: api.isSelected(row.flat.id) }, {})
			if (cell.column.id !== 'status') return () => (td.textContent = props().text)
			const box = document.createElement('input')
			box.type = 'checkbox'
			box.addEventListener('change', () => props().toggleSelected())
			const word = document.createTextNode('')
			const label = document.createElement('label')
			label.append(box, word)
			td.append(label)
			return () => {
				const { selected } = props()
				box.checked = selected
				word.data = ` ${selected ? 'Picked' : 'Waiting'}`
			}
		})
	})
	const draw = () => fills.forEach((fill) => fill())
	draw()
	let picked = rows.map((row) => api.isSelected(row.flat.id)).join()
	return instance.subscribe(() => {
		const next = rows.map((row) => api.isSelected(row.flat.id)).join()
		if (next === picked) return
		picked = next
		draw()
	})
}

export default function mount(host: HTMLElement) {
	definePickingTable()
	const grid = document.createElement('picking-table') as HTMLElement & {
		rows?: Pick[]
		columns?: ColumnDef[]
		selection?: string
	}
	grid.setAttribute('aria-label', 'Picking list')
	grid.selection = 'multiple'
	grid.rows = picks
	grid.columns = columns
	const style = document.createElement('style')
	style.textContent = `picking-table-row[data-selected] { background: light-dark(#e8f5e9, #1a3a2a); } picking-table-row label { display: inline-flex; align-items: center; gap: 6px; }`
	host.append(style, grid)
}
