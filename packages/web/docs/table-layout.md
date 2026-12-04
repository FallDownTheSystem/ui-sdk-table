# Table layout

Walk the rows and cells of a table as data, to render them with parts of your own.

The reference `Table` is one renderer of the table. To write your own, for markup it does not give or a framework it does not have, read the plan that it reads: `tableLayout(api)` from `ui-sdk-table-core` says which rows and cells there are, where each sits in the grid and which props its part takes. Each adapter's `/reference` code is built on it.

```ts title="plan.ts"
import { createParts } from '@ui-sdk/web'
import { structureSnapshot, table, tableLayout, type ColumnDef } from 'ui-sdk-table-core'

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
```

Press Price per kg: the rows sort by price, because the renderer reads the plan again when the rows change. Press it again to sort the other way.

## What it does

- **A plain plan.** `tableLayout(api)` returns `{ columns, head, body, foot }`: arrays of rows with their cells, and no elements. Your renderer loops over them with its own lists.
- **Part props included.** Each row has the `key`, `value` and `index` of its part, and each cell its `key`, `value`, `row`, `col` and spans, so the grid roles, focus and `aria-*` indexes come out right.
- **Every kind of row.** The row of letters, header rows, data rows, group rows, detail rows, the empty row and the footer each have a `kind`, so a `switch` picks the part.
- **The row window.** Rows far from the scroll frame give way to spacer rows with a `size` in pixels.
- **Cells on demand.** Data rows and group rows make their `cells` when they are first read, so a row your renderer skips costs nothing.
- **When to read again.** `structureSnapshot(instance)` gives a new array only when the rows or the columns changed, so your renderer knows when to call `tableLayout` again.

## Use it

### Get the api

`tableLayout` takes the api of a table instance. A renderer of its own creates the instance with the root of its framework, as the hero does: `usePrimitive(table, options)` of `@ui-sdk/<framework>/primitive` gives a handle with `api` and `instance`, and `usePart(handle, 'root', …)` renders the root element. Web Components get the instance in the `render` hook of a root defined with `createParts(table, { root: { render } })`.

### Read the plan

```ts
import { tableLayout } from 'ui-sdk-table-core'

const layout = tableLayout(handle.api)
// layout.columns: the columns in view, in order
// layout.head:    the row of letters, if any, and the header rows
// layout.body:    the rows of the body, in order
// layout.foot:    the footer row, or undefined
```

### Render it again when the structure changes

The api is not reactive. Follow `subscribe` of the instance, and read the plan again when `structureSnapshot` gives a new array (see [Follow changes](#follow-changes)).

## Rows

Each row of the plan has a `kind` and a `key` that tells it apart from the other rows of its section. Every row but a spacer has `index`, the `index` prop of its part: its row in the grid from 0, with the row of letters and the header rows first.

| `kind` | Part | Where | What else it holds |
| --- | --- | --- | --- |
| `letters` | `header-row` | `head`, with `columnLetters` | `value`, `cells` of kind `letter` |
| `header` | `header-row` | `head` | `value`, `position` among the header rows, `cells` of kind `header` |
| `row` | `row` | `body` | `value`, `position` among the body rows, `flat`, `node`, lazy `cells` of kind `cell` |
| `group` | `row` | `body` | `value`, `position`, `flat`, `group`, `path`, lazy `cells` of kind `group-label` and `group-total` |
| `detail` | `row` | `body` | `value`, `position`, `flat`, `node`, one cell of kind `detail` |
| `spacer` | `spacer` | `body`, with `rowWindow` | `value` and `size` in pixels; no `index` |
| `empty` | `plain-row` | `body`, when no row passes | one cell of kind `empty` |
| `foot` | `plain-row` with `footer` | `foot`, when a column has a total | `cells` of kind `foot` |

`value` of a data row is its row id. `position` counts the rows of the body from 0, as `rowAttrs` does; `index` counts the grid.

## Cells

Each cell has `kind`, `key` (unique in its row, the column id for most kinds), `value` (unique in the table, the `value` prop of its part), and `row` and `col` in the grid from 0. The rest depends on the kind:

- **`header`**: `column`, `leaf` (false for a header group, which holds columns and no cells), `colspan`, `rowspan` and `pin`. Render it as a `header-cell` part with `header`.
- **`letter`**: `column`, `letter` (`undefined` for a column that leads) and `corner`.
- **`cell`**: `column` and `rowHeader`. A cell with `rowHeader` holds the number of the row and is a `header-cell` part.
- **`group-label`**: `colspan`, `covered` (the columns it spans) and `totalsInColumns`. **`group-total`**: `column`.
- **`detail`** and **`empty`**: `colspan`, the width of the table. **`foot`**: `column`.

The key of a header cell is its column, so the element stays with its column when the order changes. What goes inside a cell is yours; [Slot props](./slot-props.md) builds what each slot of the reference gets.



## The row window

With `rowWindow`, the body holds the rows pinned to the top, the rows near the scroll frame with spacer rows between them, and the rows pinned to the bottom. Render a spacer as a `spacer` part with its `value` and `size`. The part sets `--table-spacer-size` to the height of the rows it stands for; your CSS gives it that height:

```css
[data-slot='table-spacer'] {
	block-size: var(--table-spacer-size);
}
```

The frame of the window needs a height of its own and `overflow: auto`, as on [Row window](./row-window.md).



## The column window

With `columnWindow`, render what each row has in `parts`, not in `cells`, and the `colgroup` from `cols`, not from `columns`. `cells` and `columns` always hold every column, so a renderer that does not know the column window renders the whole table.

- **`cols`**: a `col` part for each column in the page, keyed and valued by the column id (`kind: 'column'`), and a `col-spacer` part with its `value` and `size` for each run of columns that is not rendered (`kind: 'spacer'`). A run that a header group crosses into is two spacers, split where the group ends, so the header of the group covers no column of another group. Without the column window, a `col` part for each of `columns`.
- **`parts`** of a row: its cells in the page and a cell of kind `spacer` in each gap: a `cell-spacer` part with its `key`, `value` and `size`. Without the column window, `parts` is the same array as `cells`.
- **`span`**: a cell that spans into columns that are left out has `span`, the columns of the markup it covers. Pass it to the part with `colspan`: the part writes `span` as the `colspan` of the element, and `colspan` as `aria-colspan`.

The first spacer of the last header row has the `value` `gap-0`: it marks where the columns that scroll start, as the first spacer row does for the rows. Keep it in the page, also when its `size` is 0.

## Follow changes

`structureSnapshot(instance)` returns a function. Call it from the `subscribe` of the instance: it gives the same array while each key of `tableStructureKeys` holds the same value, and a new array after one changed. A new selection, an active cell or a step of a resize give the same array, so they render no row; the parts render their own state.

`tableStructureKeys` are `revision`, `presentation`, `sort`, `filter`, `groupBy`, `page`, `expanded`, `columnVisibility`, `columnOrder`, `columnPinning`, `columnDrag`, `rowPinning`, `rowWindow`, `columnWindow` and `columnAggregates`. `referenceStructureKeys` of `ui-sdk-table-core/reference` is the same array under its old name.

An option changes the snapshot too. So the snapshot is the one signal to plan again.

- `revision` changes with an option that changes which rows show, in what order or how many: `rows`, `columns`, `getChildren`, `searchMode`, `fuzzyThreshold`, `sortChildren`, `manualSort`, `manualFilter`, `formulas`, `manualPage`, `rowCount`, `loading`, `hasMore` and `locale`.
- `presentation` changes with any other option that is no state and no callback, such as `columnLetters`, `stickyHeader` or `messages`, and with those of the list above that a part reads too: `columns`, `getChildren`, `formulas`, `manualPage`, `rowCount`, `loading`, `hasMore` and `locale`.
- `getRowId` and `canGroup` change neither: each must give the same answer for the same row. `controller`, `multiSort`, `alwaysSorted`, `searchDebounce`, `history` and `facets` change neither too: only an action, a timer or a read of the view uses them, and each reads the option of the moment.

An option counts as changed when it is another value or another object, and a new function is a change: a new `getChildren` builds every row again. Pass functions and objects that stay the same from render to render.

Compare the snapshot yourself in the listener and render again when it changed. The reference element does the same in `reference-dom.ts`, and batches the render in a microtask:

```ts
const read = structureSnapshot(instance)
let seen = read()
const stop = instance.subscribe(() => {
	const next = read()
	if (next !== seen) render()
	seen = next
})
```



## Examples

### Grouped sales with totals

A renderer of its own for group rows: the label cell of a group spans the first columns and the totals sit under their columns, all from the plan.



### Cards on a phone

The same plan, rendered as a list of cards for each data row, with the table parts for focus and roles. The plan does not care how a row looks.



## API reference

### Functions

| Function | What it does |
| --- | --- |
| `tableLayout(api)` | The plan of the table now: `{ columns, cols, head, body, foot }` |
| `structureSnapshot(instance)` | A function that gives a new array only after a key of `tableStructureKeys` changed |
| `tableStructureKeys` | The keys of the state that decide which rows and columns the table has |

### Types

- **Plan:** `TableLayout`, `TableApi` (the api that `tableLayout` takes), `TableStructureKey`, `LayoutCol` for an entry of `cols`, `ColumnWindowPart` for a part of `api.columnParts()`.
- **Rows:** `LettersLayoutRow`, `HeaderLayoutRow`, `DataLayoutRow`, `GroupLayoutRow`, `DetailLayoutRow`, `SpacerLayoutRow`, `EmptyLayoutRow`, `FootLayoutRow`, and `BodyLayoutRow` for any row of the body.
- **Cells:** `LetterLayoutCell`, `HeaderLayoutCell`, `BodyLayoutCell`, `GroupLabelLayoutCell`, `GroupTotalLayoutCell`, `DetailLayoutCell`, `EmptyLayoutCell`, `FootLayoutCell`, and `SpacerLayoutCell` for a spacer of the column window.

Every name is an export of `ui-sdk-table-core`. `referenceStructureKeys` stays an export of `ui-sdk-table-core/reference`, as an alias of `tableStructureKeys`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
