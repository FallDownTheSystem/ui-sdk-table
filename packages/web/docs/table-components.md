# Table components

Compose a table from native parts. Start with the root, add the header and body, then choose the interactive parts you need.

## Choose a component

| What you need | Parts |
| --- | --- |
| Supply rows, columns, options and change callbacks | [TableRoot](./component-root.md) |
| Render column headers | [TableHead](./component-head.md), [TableHeaderRow](./component-header-row.md), [TableHeaderCell](./component-header-cell.md) |
| Render the visible records and their cells | [TableBody](./component-body.md), [TableRow](./component-row.md), [TableCell](./component-cell.md) |
| Lay out columns or resize a column | [TableCol](./component-col.md), [TableResizer](./component-resizer.md) |
| Show a footer or a structural row | [TableFoot](./component-foot.md), [TablePlainRow](./component-plain-row.md) |
| Reserve space for rows outside the window | [TableSpacer](./component-spacer.md) |
| Reserve space for columns outside the window | [TableColSpacer](./component-col-spacer.md), [TableCellSpacer](./component-cell-spacer.md) |
| Edit a value and show a validation error | [TableEditor](./component-editor.md), [TableEditError](./component-edit-error.md) |
| Fill cells from a selection | [TableFillHandle](./component-fill-handle.md) |

Each component page explains its inputs, the events it handles and the behavior supplied by the primitive. Structural parts do not introduce their own change events. Use the selected framework’s example below to see how the parts fit together.

```ts title="parts.ts"
import { type ColumnDef } from '@ui-sdk-table/core'
import { defineTableElements } from '@ui-sdk-table/web'

type Planet = { id: string; name: string; moons: number }

const planets: Planet[] = [
	{ id: 'mars', name: 'Mars', moons: 2 },
	{ id: 'jupiter', name: 'Jupiter', moons: 95 },
	{ id: 'saturn', name: 'Saturn', moons: 146 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons' },
]

export default function mount(host: HTMLElement) {
	defineTableElements()
	const table = document.createElement('ui-table')
	table.setAttribute('aria-label', 'Planets and their moons')
	table.rows = planets
	table.columns = columns
	const head = document.createElement('ui-table-head')
	const header = document.createElement('ui-table-header-row')
	header.value = 'header'
	header.index = 0
	columns.forEach((column, col) => {
		const cell = document.createElement('ui-table-cell')
		Object.assign(cell, { value: `h|${column.id}`, row: 0, col, header: true })
		cell.textContent = column.header ?? column.id
		header.append(cell)
	})
	head.append(header)
	const body = document.createElement('ui-table-body')
	planets.forEach((planet, i) => {
		const row = document.createElement('ui-table-row')
		row.value = planet.id
		row.index = i + 1
		for (const [col, key] of (['name', 'moons'] as const).entries()) {
			const cell = document.createElement('ui-table-cell')
			Object.assign(cell, { value: `${planet.id}|${key}`, row: i + 1, col })
			cell.textContent = String(planet[key])
			row.append(cell)
		}
		body.append(row)
	})
	table.append(head, body)

	host.append(table)
}
```

Click Mars, then press ArrowRight to reach its moon count and ArrowDown to reach Jupiter’s. The parts move focus without an arrow-key handler in the example.

## The four layers

1. **Behaviors** implement individual interactions. For example, `createTableGrid` handles grid focus and `createTableRange` handles a range of cells. These are pieces of the table implementation, not separate imports you need in an app.
2. **The primitive**, `table` from `@ui-sdk-table/core`, connects those behaviors to the row model and table state. It defines what each element does: which cell can take focus, which role and attributes it exposes, and how it responds to a key. It doesn't render the rows.
3. **Parts** bind the primitive to elements you compose. In the example, the app supplies the header, rows, cells and their text. The cell part supplies the focus and keyboard behavior; your CSS can target it with `[data-slot="table-cell"]`.
4. **The reference implementation** is an optional composition of those parts. It turns rows and columns into a complete table, including grouped headers, editors and a footer. Read the [reference implementation source code](./reference-implementation.md#source-code) to see where it puts an editor or how it renders a group. You don't need the reference to use the parts.

## Two kinds of slot

A **primitive slot** describes an element's job: for example, both a column header and a body cell use `cell`. Supplying **content** is a different job. With parts, you put the content inside the cell yourself. With the reference, you can replace the content of a column while keeping the cell element and its behavior.

With Web Components, put text or DOM nodes inside `<ui-table-cell>`; a primitive slot isn't an HTML `<slot>`. For a complete table, `defineReferenceTable()` from `@ui-sdk-table/web/reference` registers `<ui-reference-table>`. Assign `grid.renderers = { 'col-name': ({ text }) => text.toUpperCase() }` on that element to change just the `name` column. To control selection, set `grid.selected`, listen for `selectedchange` on the root, and assign accepted `event.detail.value` values back to the property.

## Build a table from the parts

Give the root `rows`, `columns` and an accessible name. Give each row a stable `id` (or supply `getRowId`) and each column an `id`. A row part's `value` is its row id. A cell part's `value` identifies that cell: Mars's moon count stays `mars|moons` even if Mars changes position.

**Identity stays fixed; coordinates follow the view.** Here the header row has `value="header"` and `index` 0. The first body row has `index` 1; its moon count has `row` 1 and `col` 1. Set `header` on each column header. If you add sorting, filtering or paging, render the model's visible rows rather than the original array so the coordinates still match what the user sees.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`. The root is `<ui-table>`: assign `grid.rows = planets` and `grid.columns = columns` as properties, not HTML attributes. In TypeScript, `document.createElement('ui-table')` has type `TableElement<unknown>`, so the example uses `Planet[]` and `ColumnDef[]`. For a root typed `TableElement<Planet>`, the columns are `ColumnDef<Planet>[]`. Set `value` and `index` on `<ui-table-row>`; use `<ui-table-cell header>` for a column header and `<ui-table-cell>` for a data cell. Read `grid.api.rows()` on the connected root for display order. See the [Web Components guide](./web-components.md) and [Web Components API](./api-web-components.md).

Inspect the example: the root has role `grid` and reports `aria-rowcount` and `aria-colcount`. The header and body cells have roles `columnheader` and `gridcell`. Grid coordinates start at zero in code, but `aria-rowindex` and `aria-colindex` start at one. As you move with the arrow keys, `tabindex="0"` follows the active cell.

## Names

The primitive's structural slots are `root`, `head`, `body`, `foot`, `col`, `header-row`, `row`, `plain-row`, `cell` and `spacer`. For editing, filling and resizing it also defines `editor`, `edit-error`, `fill-handle` and `resizer`. These are the names behind the `data-slot` attributes: for example, `[data-slot="table-header-row"]` targets a header row regardless of which renderer created it.
