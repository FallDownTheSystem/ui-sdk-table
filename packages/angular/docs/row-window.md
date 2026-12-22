# Row window

Render only the rows near the scroll frame, so a table of many thousand rows stays fast.

A row window is for lists far longer than a screen: a server log, a year of sensor readings, every contact of a company. The table keeps all rows in its list and puts only a few dozen in the page, with a spacer row for the rest. Turn it on with `rowWindow`.

```angular-ts title="window.ts"
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-row-window-window',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-rows-window) {
			.frame {
				block-size: 280px;
				overflow: auto;
				border: 1px solid light-dark(#e4e4e7, #3a3937);
			}

			.frame tr[data-sticky] > * {
				background: light-dark(#fff, #1a1a19);
			}

			.frame [data-slot='table-row'] {
				block-size: var(--table-row-height);
			}

			.frame table {
				border-spacing: 0;
			}
			.frame tr[data-sticky] > * {
				position: sticky;
				z-index: 2;
			}
			.frame tr[data-sticky='top'] > * {
				inset-block-start: var(--table-sticky-offset, 0px);
			}
			.frame tr[data-sticky='bottom'] > * {
				inset-block-end: var(--table-sticky-offset, 0px);
			}
			[data-slot='table-spacer'] {
				height: var(--table-spacer-size);
				padding: 0;
				border: 0;
			}
		}
	`,
	template: `
		<div class="angular-rows-window">
			<div>
				<button uiButton (click)="controller.scrollToRow('r5000', 'center')">Row 5,000</button>
				<button uiButton (click)="controller.scrollToRow('r1', 'start')">First row</button>
			</div>
			<div class="frame">
				<table
					uiReferenceTable
					aria-label="Ten thousand readings"
					rowWindow
					stickyHeader
					[rowHeight]="35"
					[rows]="readings"
					[columns]="columns"
					[controller]="controller"
				></table>
			</div>
		</div>
	`,
})
export default class ReadingsTable {
	readonly readings = readings
	readonly columns = columns
	readonly controller = createTableController()
}
```

Scroll the frame, or press Row 5,000. The table renders a few dozen rows at a time, and a jump takes one step.

## What it does

- **Rows near the frame.** The table renders the rows that the scroll frame shows, and `overscan` rows more on each side.
- **Spacers.** A spacer row stands in for the rows that are not rendered, so the scrollbar is as long as the whole list.
- **Rows of any height.** With `rowHeight` every row has one height. Without it, the window measures each row as it renders.
- **Jumps.** `scrollToRow` scrolls any row into view in one step, also a row that is not rendered yet.
- **Focus.** A key that moves the active cell to a row that is not rendered scrolls it into view, and the row with the active cell stays rendered, so the table keeps its tab stop.
- **Screen readers.** `aria-rowcount` and `aria-rowindex` count every row, so a screen reader says the place of a row among all of them.

## Use it

### Turn it on

Give the table `rowWindow`, and put it in a frame with a height limit and `overflow: auto`. The frame is the nearest parent whose content is higher than itself, or the page.

```ts
rowWindow: true,
rowHeight: 35,
```

Each row needs a stable id: its `id` property, or what `getRowId(row, index, parent)` returns. The table never copies or changes a row object, so 10,000 rows stay 10,000 objects of yours.

### Give the rows a height

`rowHeight` gives every row one height in pixels. The table writes it as the CSS variable `--table-row-height`, so the style gives each row that height:

```css
[data-slot='table-row'] {
	block-size: var(--table-row-height);
}
```

Without `rowHeight`, the window measures each row, and `estimatedRowHeight` (36 by default) is the height of a row that it did not measure yet. With `hasDetail` it measures too, and `rowHeight` is only what a row counts with before.

### Style the spacers

The table has `data-row-window`. A spacer row is `[data-slot='table-spacer']` and needs `block-size: var(--table-spacer-size)`. The reference table and the site already do this.

## Jump to a row

`controller.scrollToRow(rowId, align)` scrolls a row into view in one step, also when the row is not rendered yet. `align` is `start`, `center`, `end` or `nearest` (the default). A pinned row is in view at all times, so a jump to it does nothing. A row that a filter, a page or a closed parent row hides throws an error that says so.

```ts
controller.scrollToRow('p1500', 'center')
```



## Rows of different heights

When text wraps, rows have different heights. Leave out `rowHeight`: the window measures each row once it renders, and the rows after it move to fit. Set `estimatedRowHeight` near the height of a usual row, so the scrollbar is about right before a row was measured.

```ts
rowWindow: true,
estimatedRowHeight: 56,
```



## Overscan and focus

`overscan` is how many rows more than the frame shows the window renders on each side, 8 by default. More rows make a fast scroll show fewer empty moments; fewer rows make each render cheaper.

The window works with the [grid focus](./grid-focus.md): an arrow key, Page Down or Control with End can move the active cell to a row that is not rendered, and the window scrolls to it. A press on a row that an edge of the frame cuts does not move the rows.



## A window over the columns

A table with a hundred columns or more has the same problem sideways: a week of each store, a day of each sensor. `columnWindow` renders only the columns near the scroll frame, and two more on each side. It works alone or with `rowWindow`.

```ts
columnWindow: true,
```

- **Columns near the frame.** The frame is the nearest parent that scrolls sideways, or the page. Each row has a spacer cell where columns are left out, and the `colgroup` has a spacer column, so the columns after it stay in their places.
- **Every column has a width.** The window must know where a column is without the column in the page, so a column without `width` is 150 pixels wide. The table then has `data-sized` and `--table-width`: give it `table-layout: fixed` and `inline-size: var(--table-width)`.
- **Always rendered.** Pinned columns, columns that lead the table (a checkbox, the row numbers) and the column of the active cell stay in the page wherever the frame is, so the table keeps its tab stop.
- **Keys.** An arrow key, Home, End or Control with End that moves the active cell to a column that is not rendered scrolls it into view, and so does Shift with an arrow that grows a range. A copy, a paste and a fill read the values of every cell of a range, in the page or not.
- **Cells that span.** A header group, a group row, a detail row and the empty row cover the columns in the page and the spacers between them. Their `colspan` counts the columns of the markup, and `aria-colspan` the columns of the grid. Where a header group ends among the columns that are left out, the spacer splits, so each group stands over its own columns.
- **Screen readers.** `aria-colcount` and `aria-colindex` count every column, rendered or not.

Style the spacers so that they add no width of their own:

```css
[data-slot='table'][data-column-window] {
	table-layout: fixed;
	inline-size: var(--table-width);
}
:is([data-slot='table-col'], [data-slot='table-col-spacer']) {
	inline-size: var(--table-column-width);
}
[data-slot='table-cell-spacer'] {
	padding: 0;
}
```



## Examples

### Server log

Twenty thousand lines of a log with a search. The search filters the full list; the window renders only the lines that pass, and the count of lines comes from the view.



### Contacts with letters

A long contact list with a letter bar, like the one on a phone. A letter jumps to the first contact whose name starts with it.



## API reference

### Options

| Option | What it does |
| --- | --- |
| `rowWindow` | Renders only the rows near the scroll frame, with a spacer row for the rest. Defaults to false |
| `rowHeight` | One height for every row, in pixels. Without it, the window measures each row |
| `estimatedRowHeight` | The height of a row that the window did not measure yet, in pixels. Defaults to 36 |
| `overscan` | How many rows more than the frame shows it renders on each side. Defaults to 8 |
| `columnWindow` | Renders only the columns near the scroll frame, with a spacer cell in each row for the rest. A column without a width is 150 pixels wide. Defaults to false |
| `getRowId(row, index, parent)` | A stable id for a row. Without it, the `id` property of the row is used |

### Methods

| Method | What it does |
| --- | --- |
| `scrollToRow(rowId, align?)` | Scrolls a row into view in one step, also when it is not rendered. `align` is `start`, `center`, `end` or `nearest` (the default) |

### Attributes

- `data-row-window` on the table, and the CSS variable `--table-row-height` when it has `rowHeight`.
- A spacer row is `[data-slot='table-spacer']`, with the CSS variable `--table-spacer-size`.
- `aria-rowcount` on the table and `aria-rowindex` on each row count every row, rendered or not.
- `data-column-window` on the table. A spacer column is `[data-slot='table-col-spacer']` with `--table-column-width`, and a spacer cell is `[data-slot='table-cell-spacer']` with `--table-spacer-size`, its width in pixels, and `aria-hidden`.
- `aria-colcount` on the table and `aria-colindex` on each cell count every column. A cell that spans columns that are left out has `aria-colspan` with the columns of the grid that it covers.

### Names

- **Types:** `RowAlign`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
