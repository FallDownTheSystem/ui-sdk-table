# Fill handle

Let a person drag the corner of a range to fill more cells, with a series where the values have one step.

Use it in a sheet where rows repeat a value or go on with a series: weeks, days, numbers, a forecast by month. Turn it on with `fillHandle`, or with `sheet`, which also gives the fill keys.

```angular-ts title="fill.ts"
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Lesson = { id: string; week: number | null; day: string; room: string }

const columns: ColumnDef<Lesson>[] = [
	{ id: 'week', header: 'Week', format: 'integer' },
	{ id: 'day', header: 'Day' },
	{ id: 'room', header: 'Room' },
]

@Component({
	selector: 'app-fill-handle-fill',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-fill-fill) {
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
		<div class="angular-fill-fill">
			<button uiButton (click)="fillDown()">Fill down from two rows</button>
			<table
				uiReferenceTable
				aria-label="Lessons of a course"
				sheet
				[rows]="rows()"
				[columns]="columns"
				[controller]="controller"
				(cellEdit)="edit($event)"
			></table>
		</div>
	`,
})
export default class LessonsSheet {
	readonly columns = columns
	readonly rows = signal<Lesson[]>([
		{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
		{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
		{ id: 'l3', week: null, day: '', room: '' },
		{ id: 'l4', week: null, day: '', room: '' },
		{ id: 'l5', week: null, day: '', room: '' },
	])
	readonly controller = createTableController()

	edit(change: TableCellEdit<Lesson>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}

	// The first two rows are the source: numbers and days with one step go on as a series.
	fillDown() {
		this.controller.selectCells(
			{ rowId: 'l1', columnId: 'week' },
			{ rowId: 'l5', columnId: 'room' },
		)
		void this.controller.fillCells('down', 2)
	}
}
```

Press Fill down from two rows: weeks 3, 4 and 5 and the days 2027-01-18, 01-25 and 02-01 follow, and the rooms repeat A1, B2. Or select a cell and drag the small square at its corner down.

## What it does

- **Dragging.** The handle sits at the end corner of the selected cells. A drag fills along the rows or along the columns, whichever the pointer went further on.
- **Series.** Two or more source lines of numbers or days with one step go on; everything else repeats in its order.
- **Preview.** While the drag runs, each cell that would be filled is marked, so a style shows the target before the release.
- **Keys.** In a sheet, Control or Command with D fills down and with R fills forward.
- **All or nothing, one step.** One refusal stops the whole fill, and a fill is one report and one step of the [history](./undo-and-redo.md).

## Use it

### Turn it on

The handle needs [cell selection](./cell-range.md) and cells that can be edited. `sheet` turns all of it on, with the keys; `fillHandle` alone gives the handle.

```ts
cellSelection: true,
editable: true,
fillHandle: true,
```

Setting `fillHandle` to `'vertical'` or `'horizontal'` keeps the handle and the keys on one axis. Set it to `false` to disable both even with `sheet`.

### Put the values into your rows

A fill is one report to the cell edit listener with the reason `fill`. `applyEdits` puts the values into your rows, as for any edit ([Editing](./cell-editing.md)).

### Show the handle

The fill handle is the part `[data-slot='table-fill-handle']`: an empty `span` inside the cell at the end corner of the selected cells.

- Place it with `position: absolute` at `inset-block-end` and `inset-inline-end` of its cell, which needs `position: relative`. The logical sides put it at the left corner from right to left.
- Give it `touch-action: none`.

```css
[data-slot='table-cell'] {
	position: relative;
}
[data-slot='table-fill-handle'] {
	position: absolute;
	inset-block-end: -4px;
	inset-inline-end: -4px;
	inline-size: 8px;
	block-size: 8px;
	background: teal;
	touch-action: none;
}
```

It is a tool for the pointer and no tab stop: the fill keys and `fillCells` do the same work. See [Fill handle part](./component-fill-handle.md).

## Draw the drag

While a drag runs, the table has `data-filling`. Each cell that would be filled has `data-fill-target` and `data-fill-edge` (`top`, `right`, `bottom`, `left`), so a line around the target is the same CSS as the line around a [range](./cell-range.md#draw-the-selection).

Near an edge of the scroll frame the table scrolls, also with a row window. Escape ends the drag and changes nothing.



## What a fill writes

- A source of one line repeats.
- A source of two or more lines goes on when it is numbers with one step (also negative, a fraction, upward and backward) or days with one step: `2028-02-22`, `2028-02-29` goes on with `2028-03-07`. Everything else repeats in its order.
- A fill along the rows passes values. A fill along the columns passes text through the `parse` of the next column.
- A cell that cannot be edited keeps its value and its place in the line.
- A fill from pinned rows into the rows of the list is refused: they are no neighbours in the data.

## Keep the fill on one axis

`fillHandle: 'vertical'` lets a fill go down and up only, and `'horizontal'` forward and back only. The keys follow: with `'vertical'`, Control+R is the browser's.



## Refuse a fill whole

Each value passes the schema of its column. One refusal stops the fill before any cell changes, and the table says which column refused which text. A listener that calls `details.cancel()` refuses the whole fill too.



## Fill from code

`controller.fillCells('down' | 'up' | 'forward' | 'back', source = 1)` fills the selected cells from their first `source` lines: `'down'` from the first row, `'up'` from the last row, `'forward'` from the first column, `'back'` from the last column. It works without the `fillHandle` option, which is about the handle and the keys. It throws for one selected line, for a wrong direction (with the valid ones), and with the reason of a refusal.

```ts
controller.selectCells({ rowId: 'p1', columnId: 'q1' }, { rowId: 'p3', columnId: 'q3' })
controller.fillCells('forward')
```



## Undo a fill

A fill is one step of the history. Its undo puts back the values of before, also for rows that were sorted, filtered or removed since.

## What's read out

After a fill a screen reader hears "6 cells filled.". A refusal is read out at once: "Nothing was filled. Left refuses "-1": …". The messages `cellsFilled`, `fillRefused`, `fillNowhere` (no cell under the fill can be edited) and `fillOverPinned` write your own sentences ([messages](./reference-messages.md)).

## Examples

### Growth forecast

Two months of actual numbers, and a forecast that goes on with their step. Each line has a step of its own.



### Sprint calendar

A sprint every two weeks: the numbers and the start days go on as series, and the team repeats.



## Keyboard

| Key | With `sheet` and `fillHandle` |
| --- | --- |
| Control or Command with D | Fills the selected cells down from their first row |
| Control or Command with R | Fills the selected cells forward from their first column |
| Escape during a drag | Ends the drag and changes nothing |

With one line selected the keys stay the browser's: Control+R is its reload.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `fillHandle` | The handle, and with `sheet` the fill keys. `'vertical'` or `'horizontal'` for one axis, `false` to disable both. Defaults to `sheet` |
| `onCellEdit(edits, details)` | Gets a fill with the reason `fill` |

### Methods

| Method | What it does |
| --- | --- |
| `fillCells(direction, source?)` | Fills the selected cells from their first `source` lines. Throws for one line, a wrong direction or a refusal |

### Attributes

- `data-filling` on the table during a drag.
- `data-fill-target` and `data-fill-edge` on a cell that the drag would fill.
- The part `table-fill-handle`.

### Names

- **Exports:** `fillValues`, `fillLine`, `TableFillHandle`, and the types `FillWay`, `FillDirection`, `FillDraft`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).
