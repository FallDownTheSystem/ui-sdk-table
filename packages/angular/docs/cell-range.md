# Cell range

Let a person select a block of cells by dragging, or with Shift and the arrow keys.

A range is how a person points at numbers to compare, copy, sum or change at once: hours in a timesheet, amounts in a budget, a week in a schedule. Turn it on with `cellSelection`.

```angular-ts title="range.ts"
import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

@Component({
	selector: 'app-cell-range-range',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-range-copy-and-paste-range) {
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
		<div class="angular-range-copy-and-paste-range">
			<table
				uiReferenceTable
				aria-label="Hours of the week"
				cellSelection
				editable
				[rows]="rows()"
				[columns]="columns"
				[controller]="controller"
				(cellEdit)="edit($event)"
			></table>
			<p data-testid="summary">{{ summary() }}</p>
		</div>
	`,
})
export default class HoursTable {
	readonly columns = columns
	readonly rows = signal<Week[]>([
		{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
		{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
		{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
	])
	readonly controller = createTableController()
	readonly summary = signal('Select two cells or more.')

	constructor() {
		// The table counts on request: wait until the selection rests, then ask.
		let timer: ReturnType<typeof setTimeout> | undefined
		const stop = this.controller.subscribe(() => {
			clearTimeout(timer)
			timer = setTimeout(() => this.#read(), 100)
		})
		inject(DestroyRef).onDestroy(() => {
			clearTimeout(timer)
			stop()
		})
	}

	#read() {
		const summary = this.controller.getSelectionSummary()
		this.summary.set(
			summary && summary.numbers > 1
				? `${summary.numbers} cells, sum ${summary.texts.sum}, average ${summary.texts.mean}`
				: 'Select two cells or more.',
		)
	}

	edit(change: TableCellEdit<Week>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}
}
```

Press 7.50 under Mon and press Shift with the right arrow twice: three cells are selected, and the line under the table gives their sum and average. Drag from Ben's Tue down to Cleo's Wed to select a block with the pointer.

## What it does

- **Dragging.** A press makes a cell the active one, and a drag selects every cell between it and the pointer. Shift with a press stretches the range to that cell.
- **Keyboard.** Shift with an arrow grows the range one cell. Shortcuts select whole rows, whole columns or every cell, and Escape goes back to the active cell.
- **Focus.** The active cell keeps the tab stop while the range grows around it, as [grid focus](./grid-focus.md) describes.
- **Attributes.** Each selected cell says that it is selected and which sides of the range it sits on, so a style tints the block and draws its outline.
- **Announcements.** A screen reader hears how much is selected after a key changed the range.
- **Body rows only.** A range never holds a header cell, a group row or a detail row: they hold no values.

## Use it

### Turn it on

Give the table `cellSelection`. A person can select ranges at once; nothing else in your code changes.

```ts
cellSelection: true
```

### Keep the range, if you need it

The range is the state `cellRange`: `{ anchor, end }`, two places in the grid with a `row` and a `col` each. `anchor` is where the range started and `end` is the cell it reaches. Leave it to the table, or hold it yourself with `cellRange` and `onCellRangeChange`, as every state of the table works ([State and events](./state-and-events.md)).

A range by place is for the table. To ask which cells are selected by id, read `cellSelection` of the view: `{ from, to, rows, columns }`, the first and the last cell that hold a value and how many data rows and columns are between them.

### Show it

The table marks the cells; your style draws them. A selected cell has `data-selected`, and a cell at an edge of the range has `data-range-edge` with its sides (`top`, `right`, `bottom`, `left`), so a line around the range is one rule per side.

## Select from code

`selectCells(from, to?)` selects the cells from one cell to another, by row id and column id. `selectCellRows` and `selectCellColumns` select whole rows or columns, `selectAllCells` selects every cell, and `clearCellSelection` drops the range. Each moves the active cell into the new range.

```ts
controller.selectCells({ rowId: 'w2', columnId: 'mon' }, { rowId: 'w2', columnId: 'wed' })
controller.selectCellColumns('tue')
controller.selectCellRows('w1', 'w2')
```



An agent selects cells with the same methods. See [Agents](https://ui-sdk-table.fdts.dev/docs/agents.md).

## Draw the selection

Read `data-selected` for the tint and `data-range-edge` for the outline. A cell can be at several edges at once, so build the outline from one variable per side:

```css
[data-slot='table-cell'][data-selected] {
	background: color-mix(in oklab, orange 18%, Canvas);
	box-shadow:
		var(--top, 0 0 #0000), var(--right, 0 0 #0000), var(--bottom, 0 0 #0000),
		var(--left, 0 0 #0000);
}
[data-range-edge~='top'] {
	--top: inset 0 3px 0 darkorange;
}
```



The table has `data-cell-selection`, and the active cell has `data-active`. Turn off text selection in the body of such a table (`user-select: none`), so a drag selects cells and not their text.

## Sum the selection

`getSelectionSummary()` counts the selected cells: `{ cells, count, numbers, sum, mean, min, max, texts }`, or `null` without a selection.

- `cells` is how many cells of data rows are selected, `count` how many hold a value, and `numbers` how many hold a number. The rest is of the numbers.
- `texts` are in the format of the column when the selection is inside one column of numbers. Otherwise they are plain numbers of the locale, and the average has two more decimals than the values (`35,391.67` for whole amounts), six at most.
- Ask after the selection rests rather than on every step of a drag, and again after an edit inside it. The table keeps the answer for the same selection and rows.
- Show it in a plain element, not in a live region: it changes with every step of a drag.

## Respond to a change

`onCellRangeChange(value, details)` runs for every change of the range, also each step of a drag. `details.reason` says how it came: `list-navigation` for a key, `item-press`, `drag`, `imperative` for code, or `reset` when new rows or columns took the range away. `onCellRangeCommit` runs once when a drag that changed the range ends, which is the moment for work that should not run on every step.



`details.cancel()` in `onCellRangeChange` refuses a change, and the range stays as it was.

## What's read out

After a key changed the range, a screen reader hears a short sentence such as "2 rows by 3 columns selected". The `cellsSelected` message of the table writes your own sentence ([messages](./reference-messages.md)). A change from the pointer or from code is not read out, nor is a plain move to another cell.

## Examples

### Budget status bar

A status bar like a spreadsheet's: count, sum, average, smallest and largest of the selected amounts, in the currency of the column when the selection is inside one column.



### Weekly availability

A week where a person selects a block of hours and marks it free or busy. The buttons call `pasteCells` with one word, and a paste of one value repeats over the whole range in one report, with the check of each column.



## Keyboard

| Key | What it does |
| --- | --- |
| Shift with an arrow | Grows or shrinks the range by one cell |
| Shift with Home or End | Stretches it to the start or the end of the row |
| Shift with Control or Command and Home or End | Stretches it to the first or the last cell of the table |
| Shift with Space | Selects the rows of the range |
| Control or Command with Space | Selects its columns |
| Control or Command with A | Selects every cell |
| Escape | Drops the range and keeps the active cell |
| Tab | Leaves the table. With `sheet` or the [entry mode](./entry-mode.md), it walks a range of more than one cell |

Left and Right follow the reading direction. Every other key of the grid, such as an arrow without Shift, moves the active cell and drops the range. Escape is only taken while there is a range, so the next press reaches what is around the table, such as a dialog.

To copy, cut and paste the range, see [Copy and paste](./copy-and-paste.md). A [fill handle](./fill-handle.md) on its corner extends it.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `cellSelection` | Turns ranges on. Without it, a press and Shift with an arrow only move the active cell |
| `cellRange`, `defaultCellRange` | The range, or `null`: `{ anchor, end }` with a `row` and a `col` each |
| `onCellRangeChange(value, details)` | Runs for every change, also each step of a drag |
| `onCellRangeCommit(value, details)` | Runs once when a drag that changed the range ends |

### Methods

| Method | What it does |
| --- | --- |
| `selectCells(from, to?)` | Selects from one cell to another, by `{ rowId, columnId }` |
| `selectCellRows(fromRowId, toRowId?)` | Selects whole rows, as the list shows them |
| `selectCellColumns(fromColumnId, toColumnId?)` | Selects whole columns, as the table shows them |
| `selectAllCells()` | Selects every cell |
| `clearCellSelection()` | Drops the range |
| `getSelectionSummary()` | Counts the selected cells, or `null` |

### View

| Field | What it holds |
| --- | --- |
| `cellSelection` | `{ from, to, rows, columns }` by id, or `null` when no cell of a data row is selected |
| `activeCell` | The cell with the tab stop, `{ rowId, columnId }`, when it is a cell of a data row |

### Attributes

- `data-cell-selection` on the table, `data-active` on the active cell.
- `data-selected` and `data-range-edge` on the cells of a range.

### Names

- **Exports:** `summarize`, and the types `CellRange`, `CellBounds`, `RangeSummary`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).
