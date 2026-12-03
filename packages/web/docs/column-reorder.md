# Column reorder

Let a person move a column to another place by dragging its header, or with the keyboard.

Reordering is how a person puts the columns they compare side by side: the price beside the size of a home, the room beside the diet on a ward list. Turn it on with `reorderable`.

```ts title="order.ts"
import type { ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Planet = { id: string; name: string; moons: number; day: number; year: number }

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons', format: 'integer' },
	{ id: 'day', header: 'Day, hours', format: 'decimal' },
	{ id: 'year', header: 'Year, days', format: 'integer' },
]

const planets: Planet[] = [
	{ id: 'p1', name: 'Mercury', moons: 0, day: 4222.6, year: 88 },
	{ id: 'p2', name: 'Venus', moons: 0, day: 2802, year: 225 },
	{ id: 'p3', name: 'Earth', moons: 1, day: 24, year: 365 },
	{ id: 'p4', name: 'Mars', moons: 2, day: 24.7, year: 687 },
]

// The whole header cell is the grip; a header that is picked up has data-moving.
const styles = `
.web-column-reorder th[data-slot='table-cell'] { cursor: grab; user-select: none; }
.web-column-reorder th[data-moving] { outline: 2px dashed Highlight; outline-offset: -2px; }
.web-column-reorder th[data-grabbed] { cursor: grabbing; background: color-mix(in oklab, Highlight 15%, Canvas); }
`

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = styles
	const frame = document.createElement('div')
	frame.className = 'web-column-reorder'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Planet>
	table.setAttribute('aria-label', 'Planets')
	table.rows = planets
	table.columns = columns
	table.reorderable = true
	// Empty until a person moves a column: then it holds every id in its place.
	table.columnOrder = []
	const status = document.createElement('p')
	status.dataset.testid = 'order'
	status.textContent = 'Order: as defined'
	table.addEventListener('columnorderchange', ({ detail }) => {
		table.columnOrder = detail.value
		status.textContent = `Order: ${detail.value.join(', ')}`
	})
	frame.append(table, status)
	host.append(style, frame)
}
```

Drag the Year header to the left of Moons: the columns make room as you pass them, and the line under the table gives the new order. Press Tab to the Planet header, press Space, then the right arrow twice and Space again: Planet moves to the third place.

## What it does

- **Dragging.** The whole header cell is the grip. A drag starts only after the pointer moves, so a press on a sort button stays a press.
- **Keyboard.** Space picks a column up on its header. The arrows, Home and End move it, Space or Enter drops it, and Escape puts it back.
- **What moves.** The columns in view that are not pinned and do not lead the table. A pinned column keeps its place among the pinned columns, and a lead column stays first.
- **Focus.** The active cell follows its column, so a person keeps looking at the column they looked at.
- **Announcements.** A screen reader hears the pick-up, each step and the drop.
- **Attributes.** A header that is picked up says so, so a style lifts it.

## Use it

### Turn it on

Give the table `reorderable`. `reorderable` on a column says otherwise for that column: `reorderable: false` keeps it where it is.

```ts
reorderable: true
```

### Keep the order, if you need it

The order is the state `columnOrder`: column ids in display order. Columns that are not listed come after them, in definition order. Leave it to the table, or hold it with `columnOrder` and `onColumnOrderChange`, as every state of the table works ([State and events](./state-and-events.md)).

### Show the move

A header that is picked up has `data-moving`, and `data-grabbed` while a pointer drags it.

```css
th[data-moving] {
	outline: 2px dashed Highlight;
}
th[data-grabbed] {
	cursor: grabbing;
}
```

## Keep a column in its place

`reorderable: false` on a column keeps it from being picked up. `lead: true` puts a column before every other column, whatever the order says; use it for the checkbox of a row. A column order and the pins do not hold a lead column.



## Move from code

`moveColumn(columnId, index)` moves a column to a place among the columns that can move, from 0. It throws for a column that leads the table and for a pinned one (free it with `pinColumn` first). `setColumnOrder(columnIds)` puts the columns in this order; the ones that are not listed come after, in the order of the definitions, and it throws for an id that is listed twice. `resetColumnOrder()` brings the order back to `defaultColumnOrder`, or the order of the definitions, with the reason `reset`.

```ts
controller.moveColumn('time', 0)
controller.setColumnOrder(['runner', 'age', 'time'])
```



An agent moves columns with the same methods. See [Agents](https://ui-sdk-table.fdts.dev/docs/agents.md).

## Respond to a change

`onColumnOrderChange(value, details)` runs once for each move, when the column is dropped: `details.reason` is `drag` for a pointer, `move-key` for the keyboard and `imperative` for code. `details.cancel()` refuses the move, and the column goes back.



## What's read out

A screen reader hears each step of a move: "Picked up Moons, column 2 of 4.", "Moons, column 3 of 4.", "Dropped Moons at column 3 of 4." and, after Escape, "Moons is back at column 2 of 4." The places count the columns that can move. The `columnMoved` message of the table writes your own sentences ([messages](./reference-messages.md)).

## Examples

### Column chooser

A panel beside the table lists the columns in the order the table shows them, from `visibleColumns` of the view, with a button to move each one.



### Views for each team

A ward list that each team reads in its own order. A view lists only the columns it cares about first; the rest follow in definition order.



## Keyboard

| Key | On a header cell |
| --- | --- |
| Space | Picks a column up. While it is up, Space or Enter drops it |
| Left or Right | Moves a column that is up by one place |
| Home or End | Moves it to the first or the last place |
| Escape | Puts it back where it was |
| Enter | Sorts a column that is `sortable`, while no column is up |

Left and Right follow the reading direction.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `reorderable` | Lets a person move every column. Defaults to false |
| `columnOrder`, `defaultColumnOrder` | Column ids in display order |
| `onColumnOrderChange(value, details)` | Runs for each move |

On a column: `reorderable` and `lead`.

### Methods

| Method | What it does |
| --- | --- |
| `moveColumn(columnId, index)` | Moves a column to a place among the columns that can move, from 0 |
| `setColumnOrder(columnIds)` | Puts the columns in this order |
| `resetColumnOrder()` | Brings the order back to what the table started with |

### Attributes

- `data-moving` on a header that is picked up, and `data-grabbed` while a pointer drags it.
- `data-lead` on the cells of a lead column.

### Names

- **Messages:** `columnMoved`, which gets the type (`grab`, `move`, `drop`, `cancel`), the label of the column, its position from 1 and the total.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=columns).
