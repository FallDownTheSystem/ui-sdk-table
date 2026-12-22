# Column resize

Let a person change the width of a column by dragging the edge of its header, or with the keyboard.

Resizing is how a person makes room for what they read: a long title in a reading list, a message in a log, a name that a narrow column cuts. Turn it on with `resizable`.

<Example name="column-resize/widths" caption="Drag the line at the end of the Title header to the right: the column grows under the pointer, and the line under the table gives the new width. Press Tab until the handle has focus and press the right arrow: the column grows by 10 pixels." />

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

<Example name="column-resize/limits" caption="Drag the end of Payee far to the right: it stops at 260 pixels. Drag it far to the left: it stops at 120. Status has no handle, because its column says resizable: false." />

## Respond to a change

`onColumnWidthsChange(value, details)` runs for each step of a resize, with the reason `drag` for a pointer, `resize-key` for a key, `imperative` for code, and `escape-key` when Escape ends a drag and puts the widths back. `onColumnWidthsCommit(value, details)` runs once when a resize ends: on release of the handle, and after each key. `details.cancel()` in a change refuses it.

<Example name="column-resize/steps" caption="Drag the end of Item: the count of steps grows as you move, and letting go writes one commit with the reason drag. Tab to a handle and press the right arrow: one change and one commit, both with the reason resize-key." />

## Resize from code

`setColumnWidth(columnId, width)` gives a column a width in pixels, inside its limits, and `null` takes the width away again. `resetColumnWidths()` takes every width that a resize or `setColumnWidth` gave away, so each column has the width of its definition again. Both report a change and a commit with the reason `imperative`.

```ts
controller.setColumnWidth('to', 260)
controller.resetColumnWidths()
```

<Example name="column-resize/from-code" caption="Press Wide destination: To grows to 260 pixels. Drag another column wider, then press Reset the widths: every column has the width of its definition again." />

## What's read out

The handle has the name "Resize" with the column (`resizeColumn` of [messages](./reference-messages.md)), and its value in words, such as "Title, 200 pixels wide." After a key changed the width, a screen reader hears the new value; `columnResized` writes your own sentence.

## Examples

### Widths that stay

A list of tickets that remembers the widths of the last visit. It saves in `onColumnWidthsCommit`, once a drag ends, rather than on every step.

<Example name="column-resize/saved" caption="Make Title wider and reload the page: the width stays. Press Forget my widths: every column has its own width again." />

### Width presets

A log viewer with two layouts, one for reading messages and one for comparing services. A preset is a whole `columnWidths` value, so it is one change.

<Example name="column-resize/presets" caption="Press Messages first: Message takes most of the room. Press Services first: Service grows and Message shrinks. Press As defined to go back." />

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

<AdapterReference />

See the [Columns tiles of the sink](../sink?only=columns).
