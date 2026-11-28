# Rows

Show rows with child rows, a detail row under a row, rows pinned to an edge, and many thousand rows in a window.

Each row needs a stable id: its `id` property, or what `getRowId(row, index, parent)` returns. The table never copies or changes a row object.

## Tree rows

`getChildren(row)` gives the child rows of a row. With it, the table is a tree. The root then has the role `treegrid`, and each row has `aria-level`, `aria-posinset` and `aria-setsize`.

```ts title="tree.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Entry = { id: string; name: string; size?: number; children?: Entry[] }

const files: Entry[] = [
	{
		id: 'src',
		name: 'src',
		children: [
			{ id: 'src/main.ts', name: 'main.ts', size: 1.2 },
			{ id: 'src/app.vue', name: 'app.vue', size: 4.8 },
		],
	},
	{
		id: 'docs',
		name: 'docs',
		children: [{ id: 'docs/guide.md', name: 'guide.md', size: 9.5 }],
	},
	{ id: 'package.json', name: 'package.json', size: 0.9 },
]

const columns: ColumnDef<Entry>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{
		id: 'size',
		header: 'Size',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' kB' },
	},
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
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Entry>
	table.setAttribute('aria-label', 'Files of a project')
	table.rows = files
	table.columns = columns
	table.getChildren = (row) => row.children
	table.defaultExpanded = ['src']
	table.renderers = {
		'col-name': ({ text, expandable, expanded, toggleExpanded }) => {
			if (!expandable) return text
			const el = button(`${expanded ? '▾' : '▸'} ${text}`, toggleExpanded)
			el.setAttribute('aria-label', `Folder ${text}`)
			el.setAttribute('aria-expanded', String(expanded))
			return el
		},
	}

	host.append(table)
}
```

Press the arrow before docs to open the folder. Sort by Size: the child rows sort inside their folder.

- `expanded` holds the ids of the open rows. `expand`, `collapse`, `toggleExpanded`, `expandAll` and `collapseAll` change it.
- Custom [cell content](./cells-and-slots.md) receives `expandable`, `expanded`, `level` and `toggleExpanded`. Use them to render the button that opens a row.
- A row of a tree has `aria-level`, `aria-posinset` and `aria-setsize`, and `aria-expanded` when it has child rows.
- `sortChildren: false` keeps the child rows in their order.

## Detail rows

`hasDetail(row)` names the rows that have a detail row: one wide row under the row, which opens and closes as a tree row does.

```ts title="detail.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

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
```

Press the arrow before Sola to open its note. Northway is paid and has no note, so it has no arrow.

- The reference table’s `detail` content fills the detail row. It receives `row`, `node` and `toggleExpanded`.
- The detail row has `data-kind="detail"`.
- Pass the same function while its answers are the same: a new function makes the table list its rows again.

## Pinned rows

`rowPinning` holds the ids of the rows that stay at the top or the bottom edge: `{ top?: ids, bottom?: ids }`.

```ts title="pinned.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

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
```

Press the star before Honey to pin it. It moves to the top with Dark coffee, and a sort leaves both there.

- A filter or a page does not hide a pinned row. The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.
- A row with child rows cannot be pinned.
- `controller.pinRow(rowId, 'top' | 'bottom' | null)` pins and frees a row. Custom cell content receives `pinned`.
- A pinned row has `data-pinned` and `data-sticky` with its edge. Style it as a sticky row: see [Styling](https://ui-sdk-table.fdts.dev/docs/styling.md).

## The row window

`rowWindow` renders only the rows near the scroll frame, with a spacer row for the rest.

```ts title="window.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Reading = { id: string; number: number; sensor: string; value: number }

const SENSORS = ['North', 'East', 'South', 'West']
const readings: Reading[] = Array.from({ length: 10_000 }, (_, index) => ({
	id: `r${index + 1}`,
	number: index + 1,
	sensor: SENSORS[index % SENSORS.length] ?? '',
	value: (index * 7919) % 1000,
}))

const columns: ColumnDef<Reading>[] = [
	{ id: 'number', header: 'Row', format: 'integer' },
	{ id: 'sensor', header: 'Sensor' },
	{ id: 'value', header: 'Value', format: 'integer' },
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
	style.textContent = `
.window-readings { block-size: 280px; overflow: auto }
.window-readings ui-reference-table { border-collapse: collapse }
.window-readings [data-slot='table-row'] { block-size: var(--table-row-height) }
.window-readings [data-slot='table-spacer'], .window-readings [data-slot='table-spacer'] > td {
	block-size: var(--table-spacer-size); padding: 0; border: 0
}
.window-readings tr[data-sticky='top'] > * { position: sticky; inset-block-start: var(--table-sticky-offset, 0); background: Canvas }
`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Reading>
	table.setAttribute('aria-label', 'Ten thousand readings')
	table.rows = readings
	table.columns = columns
	table.rowWindow = true
	table.rowHeight = 35
	table.stickyHeader = true

	const frame = document.createElement('div')
	frame.className = 'window-readings'
	frame.append(table)
	host.append(
		button('Row 5,000', () => table.api?.scrollToRow('r5000', 'center')),
		button('First row', () => table.api?.scrollToRow('r1', 'start')),
		frame,
	)
}
```

Scroll the frame, or press Row 5,000. The table renders a few dozen rows at a time, and a jump takes one step.

- The frame is the nearest parent whose content is higher than itself, or the page.
- `rowHeight` gives every row one height in pixels. Without it, the window measures each row, and `estimatedRowHeight` (36 by default) is the height of a row that it did not measure yet. With `hasDetail` it measures too.
- `overscan` is how many rows more than the frame shows it renders on each side, 8 by default.
- `controller.scrollToRow(rowId, align)` scrolls a row into view in one step, also when the row is not rendered yet. `align` is `start`, `center`, `end` or `nearest` (the default).
- The table has `data-row-window` and the CSS variable `--table-row-height`. A spacer row is `[data-slot='table-spacer']` and needs `block-size: var(--table-spacer-size)`.
- `aria-rowcount` and `aria-rowindex` count every row, so a screen reader says the place of a row among all of them.

## Sticky header and footer

`stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll. The rows get `data-sticky`; the style makes them stick.

## Names

- **Types:** `TableRow`, `RowPin`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=rows).
