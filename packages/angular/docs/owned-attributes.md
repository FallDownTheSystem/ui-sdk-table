# Owned attributes

Know which attributes of a row or cell are the table's, and drop them from what your own code passes.

The table shows its roles and its state as attributes: `role`, `tabindex`, `aria-selected`, `data-selected`, `data-active` and many more. A caller that could set them could show a row as selected that is not, or give two rows one place. `tableOwnedAttrs` from `@ui-sdk-table/core` names them, and `callerAttrs(attrs)` drops them from an object of attributes. The reference `Table` passes the answers of `rowAttrs`, `cellAttrs` and `sectionAttrs` through it; a renderer of your own can do the same.

```angular-ts title="stock.ts"
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { callerAttrs, type ColumnDef } from '@ui-sdk-table/core'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import { Table } from '@ui-sdk-table/angular/reference'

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
const cellAttrs = (context: CellAttrsContext<Item>) =>
	context.kind === 'cell' && context.column.id === 'stock' && Number(context.value) < 5
		? lowStock
		: undefined

// The table passes every answer through `callerAttrs`: these are the names that reach the cell.
const kept = Object.keys(callerAttrs(lowStock) ?? {})

@Component({
	selector: 'app-owned-attributes-stock',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-owned-attributes-stock) {
			td.low {
				color: light-dark(darkred, #f08a8a);
				font-weight: 600;
			}
			[data-selected] {
				outline: 2px solid royalblue;
			}
		}
	`,
	template: `
		<div class="angular-owned-attributes-stock">
			<table
				uiReferenceTable
				aria-label="Stock of the store"
				[rows]="items"
				[columns]="columns"
				[cellAttrs]="cellAttrs"
			></table>
			<p data-testid="kept">Kept: {{ kept }}</p>
		</div>
	`,
})
export default class StockTable {
	readonly items = items
	readonly columns = columns
	readonly cellAttrs = cellAttrs
	readonly kept = kept.join(', ')
}
```

Look at Office chair and Footrest: their stock is red, from the class that cellAttrs gave, and has no blue outline, because callerAttrs dropped aria-selected and data-selected. The line under the table lists the names that were kept.

## What it does

- **One list.** `tableOwnedAttrs` is a `ReadonlySet` of the names that belong to the table: the props of its parts, `role`, `tabindex`, and the `aria-*` and `data-*` attributes that carry its state.
- **One filter.** `callerAttrs(attrs)` gives the attributes without those names. It compares names in lower case, so `Aria-Selected` is dropped too.
- **No copy when nothing is dropped.** An object that holds no owned name comes back as it is, so most answers (a class, a `data-*` name of your own) cost nothing.
- **Names stay yours.** `aria-label` and `aria-hidden` are not on the list: they name a cell or hide it, and say nothing of its state.
- **A cut cell.** `aria-colspan` is not on the list either: the table writes it only on a cell that spans columns that the [column window](./row-window.md#a-window-over-the-columns) leaves out. `callerAttrs(attrs, true)` drops it too; the reference passes `true` for such a cell, the one that has `span` in [the layout](./table-layout.md#the-column-window).
- **Used by the reference.** `rowAttrs`, `cellAttrs` and `sectionAttrs` of the reference `Table` go through `callerAttrs` before the table spreads its own attributes, in every adapter.

## Use it

### Give attributes to the reference table

Return a class, a `data-*` name of your own or an `aria-label` from `rowAttrs` or `cellAttrs`, as [Cells and slots](./cells-and-slots.md#attributes-of-rows-and-cells) shows. Anything owned is left out without a word.

### Filter attributes in a renderer of your own

Pass the attributes that come from outside your renderer through `callerAttrs` before you spread them on a part:

```ts
import { callerAttrs } from '@ui-sdk-table/core'

const attrs = callerAttrs(themeAttrs) // undefined stays undefined
```

### Show state with the table's attributes

To style a selected row, an active cell or an edited cell, read the attributes that the table sets (`[data-selected]`, `[data-active]`, `[data-editing]`), not attributes of your own.

## Rows

`rowAttrs(context)` runs for each row the table renders, with `context.kind` and the row. A `data-*` name of your own passes, so a style can read a value of the data; a name of the table, such as `data-selected`, is dropped.



## Sections

`sectionAttrs` gives attributes to the `thead`, `tbody` and `tfoot` elements. A `role` there is the table's too and is dropped.



## A renderer of your own

The parts of the table keep their own roles, `tabindex` and state attributes whatever you pass, so a renderer of your own needs `callerAttrs` for attributes that come from outside it, such as a theme or a caller of your component. Then the names are dropped in one place, as in the reference, and not left to the part.



## What changed

Before this version, the table owned fewer names. These names now belong to the table, and a caller can no longer set them through `rowAttrs`, `cellAttrs` or `sectionAttrs`:

- `aria-description` and `aria-errormessage`: a cell with a formula error carries the words of the error as `aria-description`, and the editor names its refusal with `aria-errormessage`.
- `aria-orientation`, `aria-valuemax`, `aria-valuemin`, `aria-valuenow` and `aria-valuetext`: the resizer of a column says its width with them.
- `data-formula`, `data-formula-column`, `data-formula-error` and `data-formulas`: the state of [formulas](./sheet-formulas.md).
- `data-pick`, `data-pick-edge` and `data-picked`: the state of the [pick mode](https://ui-sdk-table.fdts.dev/docs/formula-writer.md).

`aria-label` and `aria-hidden` stay settable. If your app set one of the new names, give the cell an `aria-label` instead of an `aria-description`, and move a `data-*` mark to a name of your own, such as `data-hint`.

## Examples

### Overdue invoices

`rowAttrs` marks overdue rows with a name of the app, and `cellAttrs` gives their due date an `aria-label` that says so, which passes.



### Audit a theme

A list of the names that a theme sets on cells, with what `tableOwnedAttrs` says of each, and a field to check any other name with `callerAttrs`.



## API reference

### Functions

| Name | What it does |
| --- | --- |
| `tableOwnedAttrs` | The names that belong to the table, as a `ReadonlySet<string>` in lower case |
| `callerAttrs(attrs)` | The attributes without those names. `undefined` gives `undefined`; an object without an owned name comes back as it is |

### Names

- **Types:** `PartAttrs`, the attributes of a part. `RowAttrsContext` and `CellAttrsContext` are the contexts of `rowAttrs` and `cellAttrs`.

`tableOwnedAttrs` and `callerAttrs` are exports of `@ui-sdk-table/core`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
