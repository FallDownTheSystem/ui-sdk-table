# Row selection

Let a person select one row or many, with a checkbox, Space or code.

A selection is how a person points at rows to act on together: mails to archive, tickets to close, a plan to buy, a colleague to assign. Turn it on with `selection`, as `'single'` or `'multiple'`.

<Example name="row-selection/select" caption="Check Ada and Maya. The box in the header shows that some mails are picked; press it to pick every mail that is not locked. The mail from Tomas is locked." />

## What it does

- **Single or multiple.** `selection="single"` keeps one row at a time, and a new choice takes the place of the old one. `'multiple'` keeps as many as the person picks. Without `selection`, rows cannot be selected.
- **Rows that stay out.** `canSelect(row)` keeps a row out of every selection: from a checkbox, a key, `selectAll` and code.
- **Keyboard.** Space on a row selects it or takes it out; with Shift, it selects the rows from the last one. Space on a group row selects the rows of the group.
- **Checkboxes.** Custom cell content gets `selected` and `toggleSelected(event?)`, so a checkbox in a column that leads stays in step.
- **Attributes.** A selected row has `aria-selected="true"` and `data-selected`, so a style tints it and a screen reader hears it.
- **Hidden rows keep it.** A selected row that a filter hides stays selected: the person did not see it go.

## Use it

### Turn it on

Give the table `selection`. A press on a row does not select it; Space does, and a checkbox does through `toggleSelected`.

```ts
selection: 'multiple'
```

### Keep the selection, if you need it

The state is `selected`: the ids of the selected rows. Leave it to the table, or hold it yourself with `selected` and `onSelectedChange`, as every state of the table works ([State and events](./state-and-events.md)). The view has it too, as `selected`.

### Show it

Put a checkbox in a column with `lead: true`, so it stays first, and render it with custom [cell content](./cells-and-slots.md): it receives `selected` and `toggleSelected(event?)`. Style the row by its attribute:

```css
[data-slot='table-row'][data-selected] {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
```

## One row or many

With `selection: 'single'`, a choice takes the place of the one before, and `selected` holds one id at most. Use it for a choice that is one thing: a plan, an address, a file to open. `selectAll` needs `'multiple'`, and so does `selectRows` with more than one id.

<Example name="row-selection/single" caption="Press the Solo plan and press Space: Solo takes the place of Team, and the line under the table says Plan: Solo. Press the down arrow to Office and press Space: Office takes its place." />

## Keep rows out

`canSelect(row)` says which rows can be selected. A row that it refuses has no `aria-selected` at all, Space and `selectAll` pass over it, and `select`, `toggleSelected` and `selectRows` throw for it with a message that names the row.

<Example name="row-selection/keys" caption="Press Harbour at dawn, press Space, then press the down arrow three times and press Shift with Space: the four photos from Harbour to Lighthouse are picked, except Ferry deck, which is shared and greyed out." />

## Select from code

`select(rowId)` selects one row in place of the selection. `toggleSelected(rowId, event?)` adds a row or takes it away. `selectRows(rowIds)` adds rows beside the selected ones, and `deselectRows(rowIds)` takes rows out, each in one change. `selectAll()` selects the rows that pass the filters and can be selected: `selectable` of the view. `clearSelection()` takes every row out.

```ts
controller.selectRows(['i2', 'i4'])
controller.deselectRows(['i1', 'i5'])
controller.select('i3')
```

<Example name="row-selection/from-code" caption="Press Add the late ones: Sola and Brightside are selected. Press All, then Drop the paid ones: Northway and Fernhill go, and the line reads i2, i3, i4. Press Only Arc: i3 alone." />

An agent selects rows with the same methods. See [Agents](./agents.md).

## Group rows

With `selection: 'multiple'` and [groups](./groups-and-totals.md), Space on a group row selects the rows of the group that can be selected, or takes them all out when every one of them is selected. The rows of other groups stay as they are. A group row holds no row of its own, so it has no `aria-selected`.

<Example name="row-selection/groups" caption="Press the Fruit group row and press Space: the three fruits are selected and the line says 3 of 7. Press the down arrow twice to Pears and press Space: Pears goes. Back on Fruit, Space selects the three again." />

## Respond to a change

`onSelectedChange(value, details)` runs for every change. `details.reason` says how it came: `list-navigation` for Space, `item-press` for `toggleSelected` with the event of a press, `imperative` for code. `details.cancel()` refuses the change.

## Ranges of cells

With `cellSelection`, a person selects a block of cells rather than rows: Shift with an arrow, or a drag. Its cells have `data-selected` and `data-range-edge`, and its state is `cellRange`; see [Cell range](./cell-range.md). Control or Command with C copies it as text, with tabs between cells and line breaks between rows, and with `editable` too, Control or Command with V pastes into it; see [Copy and paste](./copy-and-paste.md). Both can be on with `selection`: Space on a row still selects the row.

## Examples

### Bulk actions bar

A list of tickets where the bar above the table turns into actions while rows are selected. Each action changes the rows of the owner and clears the selection.

<Example name="row-selection/bulk" caption="Check Login page is slow and Typo in the footer: the bar reads 2 selected. Press Close: both tickets turn Closed, and the bar shows the count of tickets again." />

### Assign to a person

A picker with `selection: 'single'` and `canSelect`: a person who is away cannot be chosen, and the button names the choice.

<Example name="row-selection/picker" caption="Press Maya Okafor and press Space: the button reads Assign to Maya Okafor. Press it: the line above the table says the ticket goes to Maya. Leo Brandt is away, and Space on his row does nothing." />

## Keyboard

| Key | What it does |
| --- | --- |
| Space on a row | Selects the row, or takes it out, with `selection` |
| Shift with Space on a row | Selects the rows from the last one, with `selection="multiple"` |
| Space on a group row | Selects the rows of the group, with `selection="multiple"` |

The keys that move between cells are on [Grid focus](./grid-focus.md#keyboard).

## API reference

### Options

| Option | What it does |
| --- | --- |
| `selection` | `'single'` or `'multiple'`. Without it, rows cannot be selected |
| `canSelect(row)` | Which rows can be selected |
| `selected`, `defaultSelected` | The ids of the selected rows |
| `onSelectedChange(value, details)` | Runs for every change |

### Methods

| Method | What it does |
| --- | --- |
| `select(rowId)` | Selects one row in place of the selection |
| `toggleSelected(rowId, event?)` | Adds a row to the selection, or takes it away |
| `selectRows(rowIds)` | Selects rows beside the selected ones, in one change |
| `deselectRows(rowIds)` | Takes rows out of the selection, in one change |
| `selectAll()` | Selects every row that passes the filters and can be selected. Needs `'multiple'` |
| `clearSelection()` | Takes every row out of the selection |

### View

| Field | What it holds |
| --- | --- |
| `selected` | The ids of the selected rows |
| `selectable` | The ids of the rows that `selectAll` selects |

### Attributes

- `aria-selected` on a row that can be selected (`"true"` or `"false"`), and `data-selected` on a selected row.

### Names

- **Slot props:** `selected` and `toggleSelected(event?)` of custom cell content.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=rows).
