# The sheet options

Turn a table into a data sheet: cells that a person types into, ranges, undo and a fill handle.

Use it for data that people change cell by cell, as in a spreadsheet: prices, stock, a budget. A data sheet is the same `Table` with more options. There is no second component.

```angular-ts title="sheet.ts"
import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Item = { id: string; name: string; price: number; stock: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'stock', header: 'Stock', format: 'integer' },
]

@Component({
	selector: 'app-sheet-options-sheet',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-sheet-options-sheet) {
			td[data-selected] {
				background-color: Highlight;
				color: HighlightText;
			}
			[data-slot='table-fill-handle'] {
				display: block;
				position: absolute;
				inset-block-end: 0;
				inset-inline-end: 0;
				width: 8px;
				height: 8px;
				background: Highlight;
				cursor: crosshair;
				touch-action: none;
			}
			td:has([data-slot='table-fill-handle']) {
				position: relative;
			}
		}
	`,
	template: `
		<div class="angular-sheet-options-sheet">
			<div>
				<button uiButton [disabled]="!view()?.canUndo" (click)="controller.undo()">Undo</button>
				<button uiButton [disabled]="!view()?.canRedo" (click)="controller.redo()">Redo</button>
			</div>
			<table
				uiReferenceTable
				aria-label="Stock of the shop"
				sheet
				[rows]="rows()"
				[columns]="columns"
				[controller]="controller"
				(cellEdit)="edit($event)"
			></table>
		</div>
	`,
})
export default class StockSheet {
	readonly columns = columns
	readonly rows = signal<Item[]>([
		{ id: 'i1', name: 'Notebook', price: 4.5, stock: 120 },
		{ id: 'i2', name: 'Pencil', price: 0.8, stock: 640 },
		{ id: 'i3', name: 'Eraser', price: 1.2, stock: 310 },
		{ id: 'i4', name: 'Ruler', price: 2.3, stock: 95 },
	])
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}

	edit(change: TableCellEdit<Item>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}
}
```

Press a price and type 5: the editor opens with that character. Press Enter to save and move down. Select two cells with Shift and an arrow, press Delete, then Undo.

## Turn it on

- `sheet` is a preset: `editable`, `cellSelection`, `history` and `fillHandle` are on unless one is set to false.
- Each of them also works alone, so enabling `editable` and `history` gives an editable table with undo.
- Without these options, a table behaves as before. The keys of a sheet do nothing in a plain table.
- The table has `data-sheet` with the option.
- The owner applies every change. Handle the cell edit report and put the edits into your rows, for example with `applyEdits`. See [Editing](./cell-editing.md).

## Keys

| Key | With `sheet` |
| --- | --- |
| A character on a cell | Opens the editor with that character (`mode` is `replace`) |
| Enter in the editor | Saves and moves down, with Shift up. Inside a range it walks the range column by column |
| Tab in the editor | Saves and moves to the next cell. Inside a range it walks the range row by row |
| An arrow in the editor | After a character: saves and moves one cell (reason `list-navigation`). After F2, Enter or a double press: moves the caret. F2 in the editor turns the first into the second |
| Tab on a cell | Leaves the table. With a range of more than one cell it walks the range, and Escape drops the range |
| Delete, Backspace on a cell | Empties the selected cells (reason `clear`) |
| Control or Command with X | Cuts: the text of a copy, then a clear (reason `cut`) |
| Control or Command with V | Pastes. A block repeats over a range that it fits a whole number of times |
| Control or Command with Z; with Y or Shift+Z | Undo and redo, with `history` |
| Control or Command with D; with R | Fills the selected cells down from their first row; forward from their first column, with `fillHandle`. With one line selected the keys stay the browser's |
| Control or Command with B; with I | Makes the selected cells bold; italic. On, unless every selected cell has it, and then off |

Delete and Backspace inside an open editor remove a character. A key in a control inside a cell belongs to that control.

## Empty a cell

`emptyValue(row, column)` is what a clear writes: the `parse` of the column for an empty text, else `null` for a number or a date, `false` for a boolean and an empty text for the rest. It goes through the schema of the column, and one refusal stops the whole clear. The table then says why and changes nothing.

## The function of a total at run time

A person can change the function of a total, for example from a sum to an average.

```angular-ts title="totals.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type AggregateName, type ColumnAggregates, type ColumnDef } from '@ui-sdk-table/core'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Trip = { id: string; city: string; nights: number; cost: number }

const trips: Trip[] = [
	{ id: 't1', city: 'Lisbon', nights: 3, cost: 420 },
	{ id: 't2', city: 'Vienna', nights: 2, cost: 380 },
	{ id: 't3', city: 'Krakow', nights: 4, cost: 310 },
]

const columns: ColumnDef<Trip>[] = [
	{ id: 'city', header: 'City' },
	{ id: 'nights', header: 'Nights', format: 'integer', aggregate: 'sum' },
	{ id: 'cost', header: 'Cost', format: 'integer', aggregate: 'sum' },
]

@Component({
	selector: 'app-sheet-options-totals',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="Trips of the year"
			[rows]="trips"
			[columns]="columns"
			[(columnAggregates)]="aggregates"
		>
			<ng-template uiTableSlot="foot" let-total>
				@if (total.aggregate) {
					{{ total.text }}
					@for (name of choices; track name) {
						<button
							uiButton
							[attr.aria-label]="name + ' of ' + total.column.header"
							[attr.aria-pressed]="total.aggregate === name"
							(click)="total.setAggregate(name)"
						>
							{{ name }}
						</button>
					}
				}
			</ng-template>
		</table>
	`,
})
export default class TripsTable {
	readonly trips = trips
	readonly columns = columns
	// The app holds the function of each total. A column without an entry keeps its `aggregate`.
	readonly aggregates = signal<ColumnAggregates>({})
	readonly choices: AggregateName[] = ['sum', 'mean', 'max']
}
```

Press mean under Nights: the footer shows the average. Press sum to go back.

- `columnAggregates` is a record by column id: `'sum' | 'mean' | 'min' | 'max' | 'count' | 'uniqueCount' | 'first'`, or `null` for no total. Pass `columnAggregates` to control it, or `defaultColumnAggregates` to set its initial value.
- An entry wins over the `aggregate` of the column definition. A column without an entry keeps its definition.
- The footer, the group rows, `getTotals` and an export follow. The footer row goes away with its last total.
- `setAggregate(name | null | undefined, event?)` in custom `foot` content and `controller.setColumnAggregate(columnId, name)` change it. `undefined` gives the definition back.
- `foot` and `group-total` get `aggregate`: a name, `custom` for a function of the column, or `undefined`.
- A footer cell has `data-aggregate`. A cell whose function a person chose has the name "Average: 12.40" (messages `aggregateLabel`, `totalLabel`).
- A change of the function is no step of the history.

## Your own editor

`editor` and `edit-{column id}` get `mode` (`replace` or `edit`) and `typed`, the character that opened the editor. `save(value, event)` with an Enter key moves down. `header` gets `selectColumn(event?)`, for a control that selects the cells of the column, with Shift from the active cell on.

## A number keyboard on a phone

A column with `numberKeyboard: true` gives the field of its editor `inputmode="decimal"`. Custom editors (`editor` or `edit-{id}` in the reference table) receive the same answer as `inputMode` (`'decimal'` or `undefined`).

The table holds the attribute back where the number keyboard has no key that a person needs:

- in a cell that can hold a formula: it takes a text with `=`. `allowFormula: false` gives the keyboard back;
- in a cell whose format is set and is no number format (`integer`, `decimal`, `number`, `currency`, `percentage`), such as a cell that a person gave a date format.

The field stays a text field and never `type="number"`: such a field refuses a decimal comma in some locales, a percent sign and a pasted text.

## The view

`getView()` returns `canUndo`, `canRedo`, `activeCell` (`{ rowId, columnId }` or `null`), `cellSelection` (`{ from, to, rows, columns }`, by id, data rows only) and `columnAggregates`.

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).

## Names

- **Attributes:** `data-sheet`, `data-aggregate`.
- **Exports:** `emptyValue`, `aggregateName`, and the types `ColumnAggregates`, `AggregateName`, `TableStepReason`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
