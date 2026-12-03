# Pinned and sticky rows

Keep rows, the header and the footer at an edge of the frame while the other rows scroll.

Pinned rows are for what a person wants to see at all times: a starred product, their own place on a leaderboard, an "Other" line at the bottom. Sticky header and footer rows keep the column names and the totals in view. Turn them on with `rowPinning`, `stickyHeader` and `stickyFooter`.

<Example name="pinned-rows/pinned" caption="Press the star before Honey to pin it. It moves to the top with Dark coffee, and a sort leaves both there." />

## What it does

- **Pinned rows.** `rowPinning` holds the ids of the rows that stay at the top or the bottom edge, in order.
- **Out of the list.** A sort, a filter or a page does not move or hide a pinned row.
- **Totals.** The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.
- **Sticky header and footer.** `stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll.
- **Marks, not styles.** The rows get `data-sticky` with their edge; your style makes them stick.

## Use it

### Pin rows

`rowPinning` is `{ top?: ids, bottom?: ids }`. Start with `defaultRowPinning`, or hold it yourself with `rowPinning` and `onRowPinningChange` ([State and events](./state-and-events.md)).

```ts
defaultRowPinning: { top: ['p4'], bottom: ['other'] }
```

A row with child rows cannot be pinned.

### Make them stick

A pinned row has `data-pinned` and `data-sticky` with its edge. Style it as a sticky row, in a frame with a height limit and `overflow: auto`:

```css
[data-slot='table'] tr[data-sticky] > * {
	position: sticky;
	z-index: 2;
	background: Canvas;
}
[data-slot='table'] tr[data-sticky='top'] > * {
	inset-block-start: var(--table-sticky-offset, 0);
}
[data-slot='table'] tr[data-sticky='bottom'] > * {
	inset-block-end: var(--table-sticky-offset, 0);
}
```

The full rules, with pinned columns, are in [Styling](./styling.md#sticky-rows-and-pinned-columns).

### Let a person pin

Custom [cell content](./cells-and-slots.md) receives `pinned`, the edge of the row or nothing. A button calls `controller.pinRow(rowId, 'top' | 'bottom' | null)`.

## Pin to the bottom

Rows in `bottom` stay below the others, in their order. A sort leaves them there.

<Example name="pinned-rows/bottom" caption="Sort by Visits, then sort again: the sources change order, and Other stays at the bottom in italics." />

## Pin from code

`controller.pinRow(rowId, 'top' | 'bottom' | null)` pins and frees a row. A row pinned at one edge moves to the other; a row that is at that edge already keeps its place. It throws for a row with child rows and for an edge that is not `top`, `bottom` or `null`.

```ts
controller.pinRow('rome', 'top')
controller.pinRow('rome', null)
```

<Example name="pinned-rows/from-code" caption="Choose Lima and press Pin to bottom: Lima moves to the end and the line reads bottom lima. Press Pin to top: Lima moves to the top. Press Free: it goes back to its place." />

## Sticky header and footer

`stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll. The rows get `data-sticky` (`top` for the header, `bottom` for the footer); the style makes them stick, as for pinned rows. The footer is there when a column has an `aggregate` ([Groups and totals](./groups-and-totals.md)).

<Example name="pinned-rows/sticky" caption="Scroll the expenses: the header stays at the top and the total of 565.40 euros stays at the bottom of the frame." />

## Pinned rows and totals

A filter or a page does not hide a pinned row. The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.

<Example name="pinned-rows/totals" caption="Press Only North: Dora of South stays in view at the top, and the total drops from 495 to 340, without her 60." />

## Examples

### Your place on a leaderboard

A leaderboard of forty players where your own row is pinned to the bottom, so it stays in view however far you scroll, under a sticky header.

<Example name="pinned-rows/leaderboard" caption="Scroll the leaderboard: the blue row You at rank 27 stays at the bottom of the frame, and rank 26 is followed by rank 28 in the list." />

### Watchlist on every page

A paged list of stocks where a star pins a stock to the top. A page does not hide a pinned row, so a starred stock shows on every page.

<Example name="pinned-rows/watchlist" caption="Press the star before ELMO on page 2, then press Previous: ELMO stays at the top of page 1 too." />

## API reference

### Options

| Option | What it does |
| --- | --- |
| `rowPinning`, `defaultRowPinning` | The rows that stay at an edge: `{ top?: ids, bottom?: ids }` |
| `onRowPinningChange(value, details)` | Runs when a row is pinned or freed |
| `stickyHeader` | Keeps the header rows at the top of the scroll frame. Defaults to false |
| `stickyFooter` | Keeps the footer row at the bottom of the scroll frame. Defaults to false |

### Methods

| Method | What it does |
| --- | --- |
| `pinRow(rowId, edge)` | Pins a row to `'top'` or `'bottom'`, or frees it with `null` |

### Attributes

- A pinned row has `data-pinned` and `data-sticky` with its edge.
- A sticky header row has `data-sticky="top"`, a sticky footer row `data-sticky="bottom"`.
- Cell content receives `pinned`.

### Names

- **Types:** `RowPin`, `RowPinning`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=rows).
