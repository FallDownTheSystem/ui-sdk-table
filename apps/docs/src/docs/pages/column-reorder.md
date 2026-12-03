# Column reorder

Let a person move a column to another place by dragging its header, or with the keyboard.

Reordering is how a person puts the columns they compare side by side: the price beside the size of a home, the room beside the diet on a ward list. Turn it on with `reorderable`.

<Example name="column-reorder/order" caption="Drag the Year header to the left of Moons: the columns make room as you pass them, and the line under the table gives the new order. Press Tab to the Planet header, press Space, then the right arrow twice and Space again: Planet moves to the third place." />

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

<Example name="column-reorder/fixed" caption="Try to drag Order: it does not move, and Done stays first. Drag City to the left of Customer: it moves." />

## Move from code

`moveColumn(columnId, index)` moves a column to a place among the columns that can move, from 0. It throws for a column that leads the table and for a pinned one (free it with `pinColumn` first). `setColumnOrder(columnIds)` puts the columns in this order; the ones that are not listed come after, in the order of the definitions, and it throws for an id that is listed twice. `resetColumnOrder()` brings the order back to `defaultColumnOrder`, or the order of the definitions, with the reason `reset`.

```ts
controller.moveColumn('time', 0)
controller.setColumnOrder(['runner', 'age', 'time'])
```

<Example name="column-reorder/from-code" caption="Press Time first: Time moves to the start. Press Runner, age, time: those three come first, and Club comes after them. Press Reset the order." />

An agent moves columns with the same methods. See [Agents](./agents.md).

## Respond to a change

`onColumnOrderChange(value, details)` runs once for each move, when the column is dropped: `details.reason` is `drag` for a pointer, `move-key` for the keyboard and `imperative` for code. `details.cancel()` refuses the move, and the column goes back.

<Example name="column-reorder/changes" caption="Drag Tonnes to the start: the log gets one line with the new order and the reason drag. Pick Field up with Space, move it with the right arrow and drop it with Space: one line with the reason move-key." />

## What's read out

A screen reader hears each step of a move: "Picked up Moons, column 2 of 4.", "Moons, column 3 of 4.", "Dropped Moons at column 3 of 4." and, after Escape, "Moons is back at column 2 of 4." The places count the columns that can move. The `columnMoved` message of the table writes your own sentences ([messages](./reference-messages.md)).

## Examples

### Column chooser

A panel beside the table lists the columns in the order the table shows them, from `visibleColumns` of the view, with a button to move each one.

<Example name="column-reorder/chooser" caption="Press the down arrow next to Street: Street moves one place right in the table and down in the list. Drag a header: the list follows." />

### Views for each team

A ward list that each team reads in its own order. A view lists only the columns it cares about first; the rest follow in definition order.

<Example name="column-reorder/views" caption="Press Kitchen: Diet and Room come first. Press Doctors: Doctor, Patient and Admitted come first." />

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

<AdapterReference />

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=columns).
