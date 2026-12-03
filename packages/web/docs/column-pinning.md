# Column pinning

Keep columns at the start or the end edge of the table while the other columns scroll sideways.

Pinning is how a wide table stays readable: the name of a person beside their hours, the stop beside each time of a timetable, the total of a year beside its months. Pin columns with `columnPinning`, or let a person pin them with `pinColumn`.

```ts title="pin.ts"
import type { ColumnDef, ColumnPinning } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Week = {
	id: string
	name: string
	team: string
	mon: number
	tue: number
	wed: number
	thu: number
	fri: number
	total: number
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', width: 110 },
	{ id: 'team', header: 'Team', width: 110 },
	{ id: 'mon', header: 'Mon', width: 80, format: 'decimal' },
	{ id: 'tue', header: 'Tue', width: 80, format: 'decimal' },
	{ id: 'wed', header: 'Wed', width: 80, format: 'decimal' },
	{ id: 'thu', header: 'Thu', width: 80, format: 'decimal' },
	{ id: 'fri', header: 'Fri', width: 80, format: 'decimal' },
	{ id: 'total', header: 'Total', width: 90, format: 'decimal' },
]

const weeks: Week[] = [
	{ id: 'w1', name: 'Ada', team: 'Design', mon: 7.5, tue: 8, wed: 6, thu: 8, fri: 5, total: 34.5 },
	{ id: 'w2', name: 'Ben', team: 'Support', mon: 8, tue: 7.5, wed: 8, thu: 8, fri: 6.5, total: 38 },
	{
		id: 'w3',
		name: 'Cleo',
		team: 'Platform',
		mon: 6,
		tue: 6,
		wed: 7.5,
		thu: 8,
		fri: 8,
		total: 35.5,
	},
	{ id: 'w4', name: 'Dev', team: 'Platform', mon: 8, tue: 8, wed: 8, thu: 4, fri: 0, total: 28 },
]

// A pinned cell sticks at its offset, over an opaque background.
const styles = `
.web-column-pinning { max-inline-size: 440px; overflow-x: auto; }
.web-column-pinning [data-slot='table'] { inline-size: max-content; table-layout: fixed; border-collapse: separate; border-spacing: 0; }
.web-column-pinning [data-slot='table-col'] { width: var(--table-column-width); }
.web-column-pinning [data-slot='table-cell'][data-pinned] { position: sticky; z-index: 1; background: Canvas; }
.web-column-pinning [data-pinned='start'] { inset-inline-start: var(--table-pin-offset); }
.web-column-pinning [data-pinned='end'] { inset-inline-end: var(--table-pin-offset); }
.web-column-pinning [data-pinned='start'][data-pinned-edge] { box-shadow: inset -2px 0 0 GrayText; }
.web-column-pinning [data-pinned='end'][data-pinned-edge] { box-shadow: inset 2px 0 0 GrayText; }
`

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = styles
	const frame = document.createElement('div')
	frame.className = 'web-column-pinning'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Week>
	table.setAttribute('aria-label', 'Hours by day')
	table.rows = weeks
	table.columns = columns
	table.columnPinning = {}
	const pinned = (id: string) =>
		!!(table.columnPinning?.start?.includes(id) || table.columnPinning?.end?.includes(id))
	const name = button('Pin the name', () =>
		table.api?.pinColumn('name', pinned('name') ? null : 'start'),
	)
	const total = button('Pin the total', () =>
		table.api?.pinColumn('total', pinned('total') ? null : 'end'),
	)
	table.addEventListener('columnpinningchange', ({ detail }) => {
		table.columnPinning = detail.value as ColumnPinning
		name.textContent = `${pinned('name') ? 'Free' : 'Pin'} the name`
		total.textContent = `${pinned('total') ? 'Free' : 'Pin'} the total`
	})
	const tools = document.createElement('div')
	tools.append(name, total)
	frame.append(table)
	host.append(style, tools, frame)
}
```

Press Pin the name and Pin the total, then scroll the table sideways: Name stays at the start and Total at the end, with a line between them and the days that scroll. Press Free the name to let it scroll again.

## What it does

- **Two edges.** A column is pinned to the `start` or to the `end` of the table, and several columns can share an edge, in order.
- **Offsets.** The table measures the pinned columns and tells each pinned cell how far it sticks from its edge, so they stand side by side without a gap.
- **Attributes.** A pinned cell says to which edge, and the last pinned cell before the free ones says so too, so a style draws the line between them.
- **Lead columns.** A lead column sticks to the start with the first column that is pinned there.
- **Order.** A pinned column keeps its place among the pinned columns: a column move does not reach it.
- **Right to left.** A pin to the start sticks at the right edge.

## Use it

### Pin columns

The pins are the state `columnPinning`: `{ start?: ids, end?: ids }`, the ids at each edge in order. Leave it to the table with `defaultColumnPinning`, or hold it with `columnPinning` and `onColumnPinningChange`, as every state of the table works ([State and events](./state-and-events.md)).

```ts
defaultColumnPinning: { start: ['name'], end: ['total'] }
```

### Make them stick

The table marks what sticks; the style makes it stick. A pinned cell has `data-pinned` (`start` or `end`) and `--table-pin-offset`, how far it sticks from its edge. It needs an opaque background, so the columns that scroll under it stay hidden, and the table needs a parent that scrolls sideways.

```css
[data-slot='table-cell'][data-pinned] {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
[data-slot='table-cell'][data-pinned='start'] {
	inset-inline-start: var(--table-pin-offset);
}
[data-slot='table-cell'][data-pinned='end'] {
	inset-inline-end: var(--table-pin-offset);
}
```

[Styling](https://ui-sdk-table.fdts.dev/docs/styling.md#sticky-rows-and-pinned-columns) has the whole rule, with sticky rows: where a pinned column meets a sticky row, their shared cell goes above both layers.

### Pin from code

`pinColumn(columnId, side)` pins a column to `'start'` or `'end'`, and `null` frees it. A column pinned to the start goes after the columns pinned there already, and one pinned to the end goes before them. A column that is pinned there already keeps its place. `resetColumnPinning()` brings the pins back to `defaultColumnPinning`, or no pinned column, with the reason `reset`. `onColumnPinningChange(value, details)` runs for each change; from code the reason is `imperative`.

A column named at both edges is at the start. A header group covers its columns only on one side of a pin, so a group whose columns are split gets a header cell on each side. The label of a [group row](./groups-and-totals.md) never crosses from pinned columns to free ones: a cell sticks or scrolls as a whole.

## Draw the edge

The last pinned cell before the free ones has `data-pinned-edge`: the last one at the start, the first one at the end. A shadow there shows that columns scroll under it. `--table-pin-start-size` and `--table-pin-end-size` on the head, the body and the foot hold the widths of the pinned columns at each edge; a cell that gets focus scrolls into view, so give the cells a scroll margin of them, and it stops beside the pinned columns and not under them.

```css
[data-slot='table-cell'] {
	scroll-margin-inline: var(--table-pin-start-size, 0) var(--table-pin-end-size, 0);
}
```



## Pin with a lead column

`lead: true` puts a column before every other column, whatever the order says. It has no pin of its own: it sticks to the start with the first pinned column, and scrolls with the free columns while no column is pinned to the start. `pinColumn` throws for it. A lead column has `data-lead` on its cells.



## A pin in each header

A header slot can hold a control that pins its own column, for a table where a person picks what stays.



## Examples

### Compare plans

A pricing table where the feature names stay and a person keeps the plans they weigh beside them.



### Year report

Sales for every month of a year, with the region at the start and the total of the year at the end, in the rows and in the footer.



## API reference

### Options

| Option | What it does |
| --- | --- |
| `columnPinning`, `defaultColumnPinning` | `{ start?: ids, end?: ids }`: the columns at each edge, in order |
| `onColumnPinningChange(value, details)` | Runs for each change |

On a column: `lead`.

### Methods

| Method | What it does |
| --- | --- |
| `pinColumn(columnId, side)` | Pins a column to `'start'` or `'end'`, or frees it with `null` |
| `resetColumnPinning()` | Brings the pins back to what the table started with |

### Attributes

- `data-pinned` (`start` or `end`) on a pinned cell and its column, and `data-pinned-edge` on the last pinned cell before the free ones.
- `--table-pin-offset` on a pinned cell: how far it sticks from its edge.
- `--table-pin-start-size` and `--table-pin-end-size` on the head, the body and the foot.
- `data-lead` on the cells of a lead column.

### Names

- **Types:** `ColumnPinning`, `ColumnPin`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=columns).
