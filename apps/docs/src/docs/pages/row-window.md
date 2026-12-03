# Row window

Render only the rows near the scroll frame, so a table of many thousand rows stays fast.

A row window is for lists far longer than a screen: a server log, a year of sensor readings, every contact of a company. The table keeps all rows in its list and puts only a few dozen in the page, with a spacer row for the rest. Turn it on with `rowWindow`.

<Example name="row-window/window" caption="Scroll the frame, or press Row 5,000. The table renders a few dozen rows at a time, and a jump takes one step." />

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

<Example name="row-window/jump" caption="Type 1500 and press center: parcel 1,500 stands in the middle of the frame. Press start and end to see the same row at the top and at the bottom." />

## Rows of different heights

When text wraps, rows have different heights. Leave out `rowHeight`: the window measures each row once it renders, and the rows after it move to fit. Set `estimatedRowHeight` near the height of a usual row, so the scrollbar is about right before a row was measured.

```ts
rowWindow: true,
estimatedRowHeight: 56,
```

<Example name="row-window/heights" caption="Scroll the messages: short ones take one line and long ones three. Press Message 1,000: the jump lands on message 1,000 at the top, though most rows were never measured." />

## Overscan and focus

`overscan` is how many rows more than the frame shows the window renders on each side, 8 by default. More rows make a fast scroll show fewer empty moments; fewer rows make each render cheaper.

The window works with the [grid focus](./grid-focus.md): an arrow key, Page Down or Control with End can move the active cell to a row that is not rendered, and the window scrolls to it. A press on a row that an edge of the frame cuts does not move the rows.

<Example name="row-window/overscan" caption="Choose 0, then 40 under Overscan: the count of rows in the page goes from about 8 to about 88. Press a cell and press Control with End: focus lands on trade 5,000." />

## Examples

### Server log

Twenty thousand lines of a log with a search. The search filters the full list; the window renders only the lines that pass, and the count of lines comes from the view.

<Example name="row-window/log" caption="Type slow in the search: the count drops to 5,000 lines and the frame shows only slow queries. Clear it and press Newest to jump to the last line." />

### Contacts with letters

A long contact list with a letter bar, like the one on a phone. A letter jumps to the first contact whose name starts with it.

<Example name="row-window/contacts" caption="Press K: the frame jumps to the first contact whose name starts with K, at the top. Press A to go back to the start." />

## API reference

### Options

| Option | What it does |
| --- | --- |
| `rowWindow` | Renders only the rows near the scroll frame, with a spacer row for the rest. Defaults to false |
| `rowHeight` | One height for every row, in pixels. Without it, the window measures each row |
| `estimatedRowHeight` | The height of a row that the window did not measure yet, in pixels. Defaults to 36 |
| `overscan` | How many rows more than the frame shows it renders on each side. Defaults to 8 |
| `getRowId(row, index, parent)` | A stable id for a row. Without it, the `id` property of the row is used |

### Methods

| Method | What it does |
| --- | --- |
| `scrollToRow(rowId, align?)` | Scrolls a row into view in one step, also when it is not rendered. `align` is `start`, `center`, `end` or `nearest` (the default) |

### Attributes

- `data-row-window` on the table, and the CSS variable `--table-row-height` when it has `rowHeight`.
- A spacer row is `[data-slot='table-spacer']`, with the CSS variable `--table-spacer-size`.
- `aria-rowcount` on the table and `aria-rowindex` on each row count every row, rendered or not.

### Names

- **Types:** `RowAlign`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=rows).
