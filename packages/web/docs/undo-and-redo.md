# Undo and redo

Let a person take a change back with Control+Z and put it on again with Control+Y.

Use it in any table that a person edits: a price list, a shift plan, a grade book. It needs no code in the owner beyond `applyEdits`. Turn it on with `history`, or with `sheet`.

```ts title="undo.ts"
import { type ColumnDef, applyEdits } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const rows: Room[] = [
	{ id: 'r1', room: 'Oak', seats: 8 },
	{ id: 'r2', room: 'Pine', seats: 12 },
	{ id: 'r3', room: 'Birch', seats: 4 },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Room>
	table.setAttribute('aria-label', 'Meeting rooms')
	table.rows = rows
	table.columns = columns
	table.editable = true
	table.history = true
	let last = 'Nothing yet.'
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
		last = `${detail.reason}: ${detail.value.map((edit) => `${edit.row.room} ${String(edit.value)}`).join(', ')}`
		update()
	})
	const actions = document.createElement('div')
	actions.className = 'history-actions'
	actions.append(
		button('Add a seat', () => {
			for (const row of table.rows ?? []) void table.api?.editCell(row.id, 'seats', row.seats + 1)
		}),
	)
	const undo = button('Undo', () => table.api?.undo())
	const redo = button('Redo', () => table.api?.redo())
	actions.append(undo, redo)
	host.append(actions)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		undo.disabled = !view.canUndo
		redo.disabled = !view.canRedo
		const history = table.api?.getHistory()
		if (history)
			status.textContent = `Step ${history.position} of ${history.entries.length}. Last report: ${last}`
	}
	update()
	return api.subscribe(update)
}
```

Press Add a seat to give each room one more seat. Press Undo three times to restore the original counts, then Redo to repeat the first change.

## What it does

- **Keys.** Control or Command with Z takes the last change back on a cell; with Y or Shift+Z it puts it on again.
- **Steps.** One report that no listener refused is one step: an edit, a paste, a cut, a clear, a fill, an `editCell`, a change of formats.
- **Reports.** An undo reaches the owner as an edit with the reason `undo`, so the code that takes edits takes undos too.
- **Rows that moved.** An undo finds its rows by id, also after a sort, and scrolls to a row far away in a row window.
- **Announcements.** A screen reader hears how many cells changed back, and why when nothing did.

## Use it

### Turn it on

`history` on the table, or `sheet`. The default limits are `{ limit: 100, maxCells: 100000 }`; pass an object as `history` to change them.

```ts
editable: true,
history: true,
```

### Put the old values into your rows

An undo is a report to the cell edit listener with the reason `undo` (a redo: `redo`), with the old values as `value`. An owner that puts edits into its rows with `applyEdits` needs no code for undo. Rows need stable ids.

```ts
onCellEdit: (edits, details) => {
	// details.reason is 'undo' or 'redo' for a step of the history
	rows = applyEdits(rows, edits)
}
```

### Show buttons

The view has `canUndo` and `canRedo` for the buttons, and `controller.undo()` and `controller.redo()` do what the keys do.

## Undo with the keys

The keys act on a cell only. Typing in an open editor is no step; there, and in a control inside a cell, Control+Z is the text field's. Sort, filter, column moves and selection are not in the history.



## How an undo reaches the owner

- `details.cancel()` refuses an undo as it refuses an edit, and the step stays. The table says so.
- An undo runs no `parse` and no schema. It puts back what the data held.
- A cell whose row or column left the table is skipped and counted in the announcement. A step with no cell left is dropped.
- An undo of a row that the sort moved finds the row. An undo of a row far away in a row window scrolls to it.
- While a check of a slow server runs, a key does nothing and `undo()` throws. The step is there after the answer.

`undo` and `redo` throw with the reason: no history, nothing to undo, a refused report, a check that runs.



## Read the steps

`controller.getHistory()` returns `{ entries, position }`, oldest first. Each entry has `id`, `reason`, `source`, `cells` (how many cells got a new value), `formats` and `formulas` (whether the step changed them). `position` is how many steps are applied: `undo` takes back the last of those.

```ts
const { entries, position } = controller.getHistory()
```

The steps are no state of the view; read them again when the view changes.



## Limits

A step with more cells than `maxCells` empties the history, and the table says so. Past `limit` steps, the oldest go first.

```ts
history: { limit: 3 }
```



## Another document

Call `controller.clearHistory()` when the rows become another document. With `manualPage`, another page, sort or filter empties the history, and with `hasMore` another sort, filter or grouping does.

## What's read out

After an undo a screen reader hears "1 cell changed back.", after a redo "1 cell changed again.", with the cells that are not in the table any more or not in view. A key with nothing to undo is silent. The messages `undone`, `redone`, `undoRefused`, `nothingToUndo`, `nothingToRedo`, `historyBusy` and `historyTooLarge` write your own sentences ([messages](./reference-messages.md)).

## Examples

### Trip budgets

Two budgets in one table. Switching the budget calls `clearHistory`, so an undo never reaches into the budget before.



### Grade book

A sheet where every kind of change is one step: an edit, Delete over a range, a paste, a fill.



## Keyboard

| Key | On a cell, with `history` |
| --- | --- |
| Control or Command with Z | Undo |
| Control or Command with Y, or with Shift+Z | Redo |

The keys act on a cell only. In the editor and in a control inside a cell, Control+Z is the field's.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `history` | Turns undo and redo on. `true`, or `{ limit, maxCells }`. Defaults to `sheet` |
| `onCellEdit(edits, details)` | Gets an undo with the reason `undo` and a redo with `redo` |

### Methods

| Method | What it does |
| --- | --- |
| `undo()` | Takes the last step back. Throws with the reason |
| `redo()` | Puts the step on again that `undo` took back last |
| `clearHistory()` | Forgets every step |
| `getHistory()` | `{ entries, position }` |

### View

| Field | What it holds |
| --- | --- |
| `canUndo` | Whether `undo` has a step to take back |
| `canRedo` | Whether `redo` has a step to bring back |

### Names

- **Types:** `TableStepReason`, `TableHistoryOptions`, `HistoryEntry`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=sheet).
