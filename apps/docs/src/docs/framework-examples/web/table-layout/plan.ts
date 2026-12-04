import { createParts } from '@ui-sdk/web'
import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'

type Fruit = { id: string; name: string; price: number }

const fruit: Fruit[] = [
	{ id: 'apples', name: 'Apples', price: 2.4 },
	{ id: 'cherries', name: 'Cherries', price: 9.5 },
	{ id: 'figs', name: 'Figs', price: 6.8 },
	{ id: 'pears', name: 'Pears', price: 3.1 },
	{ id: 'plums', name: 'Plums', price: 4.25 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Fruit', sortable: true },
	{ id: 'price', header: 'Price per kg', format: 'decimal', sortable: true },
]

type Part = HTMLElement & Record<string, unknown>
const part = (tag: string, props: Record<string, unknown>) =>
	Object.assign(document.createElement(tag), props) as Part

// The `render` hook of a root of your own gets the instance, and so the api that `tableLayout` reads.
function defineFruitTable() {
	createParts(table, {
		root: { tag: 'fruit-table', display: 'table', render: renderFruit },
		head: { tag: 'fruit-table-head', display: 'table-header-group' },
		body: { tag: 'fruit-table-body', display: 'table-row-group' },
		'header-row': { tag: 'fruit-table-header-row', display: 'table-row' },
		row: { tag: 'fruit-table-row', display: 'table-row' },
		cell: { tag: 'fruit-table-cell', display: 'table-cell' },
	})
}

function renderFruit(el: HTMLElement, instance: ReturnType<typeof table>) {
	const api = instance.api
	const head = part('fruit-table-head', {})
	const body = part('fruit-table-body', {})
	el.replaceChildren(head, body)
	// The columns of this table do not change, so the header is made once.
	for (const row of tableLayout(api).head) {
		const tr = part('fruit-table-header-row', { value: row.value, index: row.index })
		for (const cell of row.cells) {
			const th = part('fruit-table-cell', {
				value: cell.value,
				row: cell.row,
				col: cell.col,
				header: true,
			})
			const button = document.createElement('button')
			button.type = 'button'
			button.textContent = cell.column.header ?? cell.column.id
			button.addEventListener('click', (event) => api.toggleSort(cell.column.id, { event }))
			th.append(button)
			tr.append(th)
		}
		head.append(tr)
	}
	// Rows are kept by key, so a sort moves the elements and gives them their new place.
	const rows = new Map<string, Part>()
	const draw = () => {
		// This table has no groups, detail rows or row window: each body row is a data row.
		for (const row of tableLayout(api).body) {
			if (row.kind !== 'row') continue
			let tr = rows.get(row.key)
			if (!tr) {
				tr = part('fruit-table-row', { value: row.value })
				for (const cell of row.cells) {
					const td = part('fruit-table-cell', { value: cell.value, col: cell.col })
					td.textContent = api.text(row.node.row, cell.column, row.flat.id)
					tr.append(td)
				}
				rows.set(row.key, tr)
			}
			tr.index = row.index
			for (const [i, cell] of row.cells.entries()) (tr.children[i] as Part).row = cell.row
			body.append(tr)
		}
	}
	// A new array only when the rows or the columns changed: a sort, not a focus move.
	const read = structureSnapshot(instance)
	let seen = read()
	draw()
	return instance.subscribe(() => {
		if (read() === seen) return
		seen = read()
		draw()
	})
}

export default function mount(host: HTMLElement) {
	defineFruitTable()
	const grid = document.createElement('fruit-table') as HTMLElement & {
		rows?: Fruit[]
		columns?: ColumnDef[]
	}
	grid.setAttribute('aria-label', 'Fruit prices')
	grid.rows = fruit
	grid.columns = columns
	host.append(grid)
}
