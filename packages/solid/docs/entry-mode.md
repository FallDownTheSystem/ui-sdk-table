# Entry mode

Turn the table into a form for many cells at once, with Save and Cancel: a person moves with Tab and types.

The entry mode is for a table that a person fills in as a whole: the hours of a timesheet, the lines of an order, the numbers of a stock count. Turn it on and off with `entry` from your own Edit button; while it is on, cells can be edited as with `editable`, unless `editable` is false or a column says otherwise. Checks, reports and your own editors work as on [Editing](./cell-editing.md).

```tsx title="entry.tsx"
import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal } from 'solid-js'
import { applyEdits, cellKey, cellValue, type CellEdit, type ColumnDef } from 'ui-sdk-table-core'
import { type CellAttrsContext } from 'ui-sdk-table-core/reference'
import { Table } from 'ui-sdk-table-solid/reference'

type Shift = { id: string; person: string; day: string; hours: number; note: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'person', header: 'Person', editable: false },
	{ id: 'day', header: 'Day' },
	{ id: 'hours', header: 'Hours', format: 'decimal', numberKeyboard: true },
	{ id: 'note', header: 'Note' },
]

export default function CellEditingEntry() {
	// The rows are yours. The draft holds the edits until Save.
	const [rows, setRows] = createSignal<Shift[]>([
		{ id: 's1', person: 'Kofi', day: 'Monday', hours: 8, note: '' },
		{ id: 's2', person: 'Ines', day: 'Tuesday', hours: 6.5, note: 'Late start' },
		{ id: 's3', person: 'Tomas', day: 'Friday', hours: 4, note: '' },
	])
	const [changes, setChanges] = createSignal(new Map<string, CellEdit<Shift>>())
	const draftRows = createMemo(() => applyEdits(rows(), [...changes().values()]))
	function onCellEdit(edits: readonly CellEdit<Shift>[]) {
		setChanges((current) => {
			const next = new Map(current)
			for (const edit of edits) {
				const key = cellKey(edit.rowId, edit.columnId)
				const original = rows().find((row) => row.id === edit.rowId)
				if (original && Object.is(cellValue(original, edit.column), edit.value)) next.delete(key)
				else next.set(key, edit)
			}
			return next
		})
	}
	const [editing, setEditing] = createSignal(false)
	const [last, setLast] = createSignal('Nothing saved yet.')
	function save() {
		const count = changes().size
		setRows(draftRows())
		setLast(`Saved ${count} ${count === 1 ? 'cell' : 'cells'}.`)
		cancel()
	}
	function cancel() {
		setChanges(new Map())
		setEditing(false)
	}
	const cellAttrs = (context: CellAttrsContext<Shift>) =>
		context.kind === 'cell' && changes().has(cellKey(context.node.id, context.column.id))
			? { 'data-changed': '' }
			: undefined

	return (
		<div class="solid-cell-editing-entry">
			<style>{`@scope (.solid-cell-editing-entry) {
		[data-entry] td[data-editable] {
			box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
			cursor: text;
		}

		td[data-changed] {
			background: light-dark(#fef9c3, #453817);
		}
		}`}</style>
			<div>
				{editing() ? (
					<>
						<Button onClick={save}>Save</Button>
						<Button onClick={cancel}>Cancel</Button>
						<span>{changes().size} changed</span>
					</>
				) : (
					<Button onClick={() => setEditing(true)}>Edit</Button>
				)}
			</div>
			<Table
				rows={draftRows()}
				columns={columns}
				entry={editing()}
				cellAttrs={cellAttrs}
				aria-label="Shifts"
				onCellEdit={onCellEdit}
			/>
			<p role="status">{last()}</p>
		</div>
	)
}
```

Press Edit, then press a day: its editor opens. Type Sunday and press Tab: the day is saved and focus goes to the hours, where typing 7 replaces the value. Press Tab, then Save. Cancel puts every cell back.

## What it does

- **Tab and Shift+Tab** on a cell and in the editor go to the next and the previous cell that can be edited, in reading order and across the rows. They pass over a cell that cannot be edited, a group row and a column that leads.
- **No trap.** From the last such cell Tab leaves the table, and from the first Shift+Tab: the table is never a trap. Inside a selected range of more than one cell, Tab walks the range.
- **One press** on a cell that can be edited opens its editor. A press with Shift, Control, Command or Alt, and a drag, keep their meaning, also with `cellSelection`.
- **A character** on a cell replaces its value, and Tab, Enter or a press elsewhere saves it, as without the mode.
- **An attribute.** The root has `data-entry`, so a style can show which cells take input.
- **A draft.** The table still never writes a row: your draft holds the edits until Save, and Cancel drops them.

## Use it

### Turn it on

Pass `entry` while the person edits, for example from an Edit button. `editable` defaults to it, so no other option is needed.

```ts
entry: editing
```

### Keep a draft

Keep a draft when the app needs Save and Cancel: display the rows with pending edits applied, commit them on Save, and discard them on Cancel. The example above shows how to keep this state in your framework. If the table accepts formulas, draft `cellFormulas` alongside the values so cancelling restores both.

### Show which cells take input

Style the cells that can be edited while the mode is on:

```css
[data-entry] [data-editable] {
	box-shadow: inset 0 -1px 0 slategray;
	cursor: text;
}
```

## Tab only to cells that take input

A column with `editable: false`, a computed column and a cell whose row says no through an `editable` function are skipped by Tab, so a person types only where a value goes.



## Mark what changed

Your draft knows which cells differ from your rows. Give those cells a mark through `cellAttrs`, and show how many there are.



## Save or cancel

Save gives the edits against your rows, one for each cell that differs; put them in with `applyEdits` or send them to your server. Cancel empties the draft, and every cell shows your rows again.



## Draft formulas too

With [formulas](./sheet-formulas.md), the draft holds the formulas of the cells with their values, so Cancel restores both.

## Examples

### Order form

An order whose quantities and notes a person changes in one go. The total reads the draft, so it follows each edit before Save, and Discard puts the order back.



### Stock count

A count of a shelf: only Counted takes input, so Tab walks down that column, row by row, and a gap below zero turns red.



## Keyboard

| Key | In the entry mode |
| --- | --- |
| Tab on a cell or in the editor | Goes to the next cell that can be edited, across the rows; the editor saves first. From the last one, leaves the table |
| Shift+Tab | The same, to the cell before. From the first one, leaves the table |
| A press on a cell | Opens its editor. With Shift, Control, Command or Alt, or in a drag, it keeps its meaning |
| A character | Replaces the value of the cell |
| Tab inside a range of more than one cell | Walks the range |

The other keys of the editor work as on [Editing](./cell-editing.md#keyboard).

## API reference

### Options

| Option | What it does |
| --- | --- |
| `entry` | Turns the mode on. Defaults to false |
| `editable` | Defaults to `entry`, so cells can be edited while it is on. `false` keeps them closed |

### Attributes

- `data-entry` on the root in the entry mode.
- `data-editable` on a cell that can be edited.

### Names

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, callbacks and JSX children, see the [Solid API reference](./api-solid.md).

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=edit).
