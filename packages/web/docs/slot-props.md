# Slot props

Build what each slot of a cell gets, for a renderer of your own that walks the table layout.

A cell of your own still needs its text, its format, a way to select its row or to save an edit. The `*Props` builders of `@ui-sdk-table/core` make those objects from the [table layout](./table-layout.md) and the state of the parts, the same objects that the reference `Table` hands its slots. Use them in a renderer of your own; with the reference `Table`, its slots already get them.

```ts title="picking.ts"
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
```

Tick the box in the Office chair row: that row turns green and its status reads Picked. Tick it again: the row goes back to Waiting.

## What it does

- **One builder per slot.** `headerProps`, `letterProps`, `cellProps`, `editorProps`, `rowHeaderProps`, `detailProps`, `groupProps`, `groupTotalProps` and `footProps` each build the props of one kind of cell.
- **State as arguments.** A builder takes the state of the row part and the cell part (`PartState`) as arguments, so the reactivity of your framework decides what renders again: a new selection renders the row, a new format the cell.
- **Actions included.** The props hold functions such as `toggleSort`, `toggleSelected`, `save` and `setAggregate`, already bound to their column or row.
- **The same objects as the reference.** The reference `Table` calls these builders for its slots, so a slot of the reference and a cell of your own read the same props.
- **Plain data.** A builder renders nothing and holds no subscription; call it when a cell renders.

## Use it

### Walk the layout

Read the plan with `tableLayout(api)` and render each row and cell with its part, as [Table layout](./table-layout.md) shows.

### Pass the state of the parts

A row part and a cell part hand their state to their content: a scoped slot in Vue, a function as children in React and Solid, a `children` snippet in Svelte, the `state` signal of the directive in Angular. Pass those states to the builder:

```ts
import { cellProps } from '@ui-sdk-table/core'

// In the content of the cell part, with `rowState` of the row part and `cellState` of the cell part:
const props = cellProps(api, row, cell, rowState, cellState)
// props.text, props.selected, props.toggleSelected(event), props.format, ...
```

`PartState` holds `selected` and `expanded` for a row, and `editing`, `checking`, `error`, `fillHandle`, `format` and `formula` for a cell. A builder reads only what it needs; pass `{}` for a state you do not have.

### Show the props

Render the text, a control or anything else from the props. A control in a cell calls the function of the props. Pass the event of a press or a key, such as a `click`: the table reads Shift and the other keys from it. Call it without an event from a `change` of a checkbox, which is no press.

## Header cells

`headerProps(api, cell)` takes a header cell of the layout and gives `column`, `label`, `leaf`, `sort`, `sortIndex`, `pin`, `formula`, and the functions `toggleSort(event)` and `selectColumn(event)`. `sort` and `sortIndex` are `undefined` for a header group.

A header group holds columns and no cells. `selectColumn` of a header group throws, as `api.selectColumnCells(id)` does for the id of a group: "is a header group and holds no cells. Select the cells of one of its columns." Give a control to select only to a header with `leaf`, or catch the error. `selectColumn` also throws without `cellSelection`.



`letterProps(api, cell)` does the same for a cell of the row of letters: `column`, `letter`, `corner` and `selectColumn(event)`, which selects what a press on the letter selects.

## Body cells

`cellProps(api, row, cell, rowState, cellState)` takes a data row and one of its cells and gives:

- `row`, the row object of the owner, `node`, its place in the row model, and `column`.
- `value`, and `text` with the format of the cell, else of its column. `format` is the format of the cell of its own, from `cellState`.
- `selected` and `expanded` from `rowState`, `expandable`, `level` and `pinned`.
- `toggleSelected(event)` and `toggleExpanded(event)`, for a checkbox or a button in the cell.
- `formula`, with formulas: the formula of the cell as a person reads it, and its error.

For a cell with `rowHeader` (`rowNumberColumn()`), `rowHeaderProps(api, row, cell)` gives `row`, `node`, `column`, `number` (from 1, counted over the pages) and `selectRow(event)`. The cell is a `header-cell` part.

## Editors

When `cellState.editing` is true, the cell shows its editor. `editorProps(api, row, cell, cellState)` gives `value`, `text` (the plain value, without a format), `error` and `checking` from the cell state, `mode` (`replace` when a typed character opened it, else `edit`), `typed`, `formula`, `inputMode`, and `save(value, event)` and `cancel()`.

A refused value keeps the editor open, and `error` says why. `editorValue(row, cell)` is the `value` of the `editor` and `edit-error` parts of the cell, for a renderer that uses those parts.



## Groups and totals

- `groupProps(api, row, cell)` takes the label cell of a group row and gives `group`, `column`, `text`, `expanded`, `level`, `totals`, `totalTexts`, `path`, `covered` and `toggleExpanded(event)`.
- `coveredTotalTexts(api, row, cell)` gives the texts of the totals of the columns that the label covers, when the totals sit under their columns. Those totals have no cell of their own, so the label must say them.
- `groupTotalProps(api, row, cell)` takes a cell of a group row under one column and gives `group`, `column`, `value`, `text`, `totals`, `aggregate`, `expanded`, `level` and `path`.
- `footProps(api, cell)` takes a cell of the footer and gives `column`, `value`, `text`, `totals`, `aggregate`, and `setAggregate(name, event)` for a picker. `null` takes the total away; `undefined` gives back the `aggregate` of the definition.



`detailProps(api, row)` takes a detail row and gives `row`, `node` and `toggleExpanded(event)`, which closes it.

## Examples

### Expenses with row numbers

The number of each row is a button that selects the cells of its row, from `rowHeaderProps`.



### Orders with details

A button in the first cell opens the detail row, from `cellProps`, and the detail row closes itself, from `detailProps`.



## API reference

### Functions

| Function | What it builds |
| --- | --- |
| `headerProps(api, cell)` | The props of a header cell |
| `letterProps(api, cell)` | The props of a cell of the row of letters |
| `cellProps(api, row, cell, rowState, cellState)` | The props of a body cell |
| `editorProps(api, row, cell, cellState)` | The props of the editor of a cell |
| `editorValue(row, cell)` | The `value` of the `editor` and `edit-error` parts: the id of the cell |
| `rowHeaderProps(api, row, cell)` | The props of the number of a row |
| `detailProps(api, row)` | The props of a detail row |
| `groupProps(api, row, cell)` | The props of the label of a group row |
| `coveredTotalTexts(api, row, cell)` | The texts of the totals that the label of a group row covers |
| `groupTotalProps(api, row, cell)` | The props of a total in a group row |
| `footProps(api, cell)` | The props of a total in the footer |

### Names

- **Types:** `HeaderSlotProps`, `LetterSlotProps`, `CellSlotProps`, `EditorSlotProps`, `RowHeaderSlotProps`, `DetailSlotProps`, `GroupSlotProps`, `GroupTotalSlotProps`, `FootSlotProps`, `PartState`, `PartAttrs`.

Every name is an export of `@ui-sdk-table/core`. The slot-prop types and the [layout types](./table-layout.md#types) live there; `@ui-sdk-table/core/reference` re-exports the slot-prop types for existing code.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
