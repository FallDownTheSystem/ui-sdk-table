# Detail rows

Open one wide row of detail under a row.

A detail row is for what does not fit in a cell: the note of a late order, the lines of an invoice, the summary of a change to review. Turn it on with `hasDetail(row)`, which names the rows that have one.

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

## What it does

- **One wide row.** A detail row is one row under its row, as wide as the table, which opens and closes as a [tree row](./tree-rows.md) does.
- **Only some rows.** `hasDetail(row)` decides which rows have one. A row without a detail row has nothing to open.
- **Same state as a tree.** The open rows are in `expanded`, with the open tree rows and groups.
- **Your content.** The reference table's `detail` content fills the detail row.
- **No values.** A detail row holds no cells of data: a cell range, a copy and a paste pass over it.

## Use it

### Name the rows

Give the table `hasDetail`. Pass the same function while its answers are the same: a new function makes the table list its rows again.

```ts
const hasDetail = (order: Order) => order.state !== 'Paid'
```

### Keep the open rows, if you need them

The open rows are the state `expanded`. Start with `defaultExpanded`, or hold it yourself with `expanded` and `onExpandedChange` ([State and events](./state-and-events.md)).

### Fill it

The reference table's `detail` content fills the detail row. It receives `row`, `node` and `toggleExpanded`. Custom [cell content](./cells-and-slots.md) receives `expandable`, `expanded` and `toggleExpanded`, for the button that opens it.

## Rows without detail

`hasDetail` answers for each row. A row that it refuses has `expandable` false, so the button does not render. To change which rows have a detail row, pass another function; keep each function you make, so the table lists its rows again only when the choice changes.



## Detail content

The `detail` content gets the row object, its `node` (with its `id`) and `toggleExpanded`, so a button inside the detail can close it. The detail row has `data-kind="detail"` for its style.



## Detail rows in a row window

With `hasDetail`, the [row window](./row-window.md) measures each row, because a detail row has a height of its own; `rowHeight` is then what a row counts with before it is measured. `expand(rowId)` opens a detail row from code, `collapse(rowId)` closes it, and `collapseAll()` closes every detail row. `expandAll()` leaves detail rows as they are.



## Examples

### Invoices with their lines

Each invoice of more than one line opens to show its lines; an invoice of one line has nothing more to show and no arrow.



### Changes to review

A list of changes where the detail holds the summary and an Approve button. The button gives the owner a new row object, and closes the detail with `toggleExpanded`.



## Keyboard

| Key | What it does |
| --- | --- |
| Enter | On a cell of a row with a detail row, opens or closes it |

A key from a control inside the cell or the detail row belongs to that control.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `hasDetail(row)` | Which rows have a detail row. Pass the same function while its answers are the same |
| `expanded`, `defaultExpanded` | The ids of the open rows, detail rows with tree rows and groups |
| `onExpandedChange(value, details)` | Runs when a row opens or closes |

### Methods

| Method | What it does |
| --- | --- |
| `expand(rowId)` | Opens a row. It throws for a row that cannot open |
| `collapse(rowId)` | Closes a row. It throws for a row that cannot open |
| `toggleExpanded(rowId, event?)` | Opens a closed row and closes an open one |
| `collapseAll()` | Closes every row, detail rows too. `expandAll()` leaves detail rows as they are |

### Attributes

- The detail row has `data-kind="detail"`.
- A row with a detail row has `aria-expanded`, and `data-expanded` when it is open.
- The `detail` content receives `row`, `node` and `toggleExpanded`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=rows).
