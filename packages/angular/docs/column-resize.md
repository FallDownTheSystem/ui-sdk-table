# Column resize

Let a person change the width of a column by dragging the edge of its header, or with the keyboard.

Resizing is how a person makes room for what they read: a long title in a reading list, a message in a log, a name that a narrow column cuts. Turn it on with `resizable`.

```angular-ts title="widths.ts"
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { type ColumnDef, type ColumnWidths } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

type Book = { id: string; title: string; author: string; year: number; pages: number }

const columns: ColumnDef<Book>[] = [
	{ id: 'title', header: 'Title', width: 200 },
	{ id: 'author', header: 'Author', width: 150 },
	{ id: 'year', header: 'Year', width: 80 },
	{ id: 'pages', header: 'Pages', width: 80, format: 'integer' },
]

const books: Book[] = [
	{
		id: 'b1',
		title: 'The Left Hand of Darkness',
		author: 'Ursula K. Le Guin',
		year: 1969,
		pages: 304,
	},
	{ id: 'b2', title: 'Beloved', author: 'Toni Morrison', year: 1987, pages: 324 },
	{ id: 'b3', title: 'The Remains of the Day', author: 'Kazuo Ishiguro', year: 1989, pages: 258 },
	{ id: 'b4', title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272 },
]

@Component({
	selector: 'app-column-resize-widths',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-column-resize-widths) {
			:scope {
				overflow-x: auto;
			}
			[data-slot='table'] {
				inline-size: var(--table-width);
				table-layout: fixed;
			}
			[data-slot='table-col'] {
				width: var(--table-column-width);
			}
			[data-slot='table-cell'] {
				position: relative;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}
			[data-slot='table-resizer'] {
				position: absolute;
				inset-block: 0;
				inset-inline-end: 0;
				inline-size: 7px;
				background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
				cursor: col-resize;
				touch-action: none;
			}
			[data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging]) {
				background-image: linear-gradient(Highlight, Highlight);
				background-size: 3px 100%;
				outline: none;
			}
		}
	`,
	template: `
		<div class="angular-column-resize-widths">
			<table
				uiReferenceTable
				aria-label="Reading list"
				resizable
				[rows]="books"
				[columns]="columns"
				[(columnWidths)]="widths"
			></table>
			<p data-testid="widths">Widths: {{ said() }}</p>
		</div>
	`,
})
export default class ReadingList {
	readonly books = books
	readonly columns = columns
	// Empty until a person resizes a column: then it holds every width.
	readonly widths = signal<ColumnWidths>({})
	readonly said = computed(() =>
		columns
			.map((column) => `${column.header} ${this.widths()[column.id] ?? column.width}`)
			.join(', '),
	)
}
```

Drag the line at the end of the Title header to the right: the column grows under the pointer, and the line under the table gives the new width. Press Tab until the handle has focus and press the right arrow: the column grows by 10 pixels.

## What it does

- **Dragging.** Each header cell has a handle at its end edge. A drag changes the width of that column under the pointer, and the other columns keep theirs.
- **Keyboard.** The handle is a focusable separator: the left and right arrows change the width by 10 pixels, by 50 with Shift. Page Up and Page Down change it by 50, and Home and End go to the smallest and the largest width. Alt with an arrow does the same from the header cell.
- **Limits.** A width stays between the smallest and the largest width of the column.
- **Steps and an end.** Each step of a drag is a change, and the end of a drag is one commit, which is the moment to save.
- **Announcements.** A screen reader hears the new width, such as "Title, 240 pixels wide."
- **Attributes.** The table gives its width and each column its width as CSS variables, so a style lays the columns out.

## Use it

### Turn it on

Give the table `resizable`, and the table renders a handle in each header cell. `resizable` on a column says otherwise for that column: `resizable: false` keeps its width and has no handle.

```ts
resizable: true
```

### Lay the columns out

The table tells the widths; your style uses them. `--table-column-width` is on each column (`col`) and cell, and `--table-width` on the table: the sum of the widths, once every column has one. A table whose columns can be resized is as wide as its columns (`inline-size: var(--table-width)`). Do not stretch it to its frame: a drag starts from the width that the column has on the screen, and a column that is shown wider than its width does not follow the pointer.

```css
[data-slot='table'] {
	inline-size: var(--table-width);
	table-layout: fixed;
}
[data-slot='table-col'] {
	width: var(--table-column-width);
}
```

The handle is the part `[data-slot='table-resizer']`, with `data-dragging` during a drag. It needs `position: absolute` in a cell with `position: relative`, and `touch-action: none`.

### Keep the widths, if you need them

The widths are the state `columnWidths`: `{ [columnId]: pixels }`. A column without an entry has the `width` of its definition. Leave it to the table, or hold it with `columnWidths` and `onColumnWidthsChange`, as every state of the table works ([State and events](./state-and-events.md)). When a resize starts, the table gives every column that has no width yet the width it has on the screen, so the others hold their place.

## Set the limits

`width`, `minWidth` and `maxWidth` of a column are pixels. A resize by a person wins over `width`. `columnMinWidth` is the smallest width of a column without `minWidth`, 48 by default, and `columnMaxWidth` the largest width of a column without `maxWidth`, with no limit by default.

```ts
{ id: 'payee', width: 180, minWidth: 120, maxWidth: 260 }
```



## Respond to a change

`onColumnWidthsChange(value, details)` runs for each step of a resize, with the reason `drag` for a pointer, `resize-key` for a key, `imperative` for code, and `escape-key` when Escape ends a drag and puts the widths back. `onColumnWidthsCommit(value, details)` runs once when a resize ends: on release of the handle, and after each key. `details.cancel()` in a change refuses it.



## Resize from code

`setColumnWidth(columnId, width)` gives a column a width in pixels, inside its limits, and `null` takes the width away again. `resetColumnWidths()` takes every width that a resize or `setColumnWidth` gave away, so each column has the width of its definition again. Both report a change and a commit with the reason `imperative`.

```ts
controller.setColumnWidth('to', 260)
controller.resetColumnWidths()
```



## What's read out

The handle has the name "Resize" with the column (`resizeColumn` of [messages](./reference-messages.md)), and its value in words, such as "Title, 200 pixels wide." After a key changed the width, a screen reader hears the new value; `columnResized` writes your own sentence.

## Examples

### Widths that stay

A list of tickets that remembers the widths of the last visit. It saves in `onColumnWidthsCommit`, once a drag ends, rather than on every step.



### Width presets

A log viewer with two layouts, one for reading messages and one for comparing services. A preset is a whole `columnWidths` value, so it is one change.



## Keyboard

| Key | What it does |
| --- | --- |
| Left or Right, on a handle | Makes the column narrower or wider by 10 pixels |
| Shift with Left or Right, on a handle | By 50 pixels |
| Page Up or Page Down, on a handle | Makes the column wider or narrower by 50 pixels |
| Home, on a handle | Gives the column its smallest width |
| End, on a handle | Gives the column its largest width. Without a `maxWidth` or `columnMaxWidth`, it does nothing |
| Alt with Left or Right, on a header cell | Makes the column narrower or wider by 10 pixels, with Shift by 50 |
| Escape, during a drag | Ends the drag and puts the widths back |

Left and Right follow the reading direction.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `resizable` | Lets a person resize every column. Defaults to false |
| `columnMinWidth` | The smallest width of a column without `minWidth`. Defaults to 48 |
| `columnMaxWidth` | The largest width of a column without `maxWidth`. Without it, no limit |
| `columnWidths`, `defaultColumnWidths` | `{ [columnId]: pixels }` |
| `onColumnWidthsChange(value, details)` | Runs for each step of a resize |
| `onColumnWidthsCommit(value, details)` | Runs once when a resize ends: on release, and after each key |

On a column: `resizable`, `width`, `minWidth` and `maxWidth`.

### Methods

| Method | What it does |
| --- | --- |
| `setColumnWidth(columnId, width)` | Gives a column a width in pixels, or takes it away with `null` |
| `resetColumnWidths()` | Takes every width away |

### Attributes

- `--table-width` on the table and `--table-column-width` on a column and a cell, for a table with widths. The table has `data-sized` while every column has a width.
- The part `[data-slot='table-resizer']`, a `separator` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`, and `data-dragging` during a drag.

### Names

- **Types:** `ColumnWidths`.
- **Messages:** `resizeColumn`, `columnResized`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=columns).
