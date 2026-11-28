# History

Let a person take a change back with Control+Z and put it on again with Control+Y.

Use it in any table that a person edits. It needs no code in the owner beyond `applyEdits`.

```tsx title="undo.tsx"
import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal, onSettled } from 'solid-js'
import {
	applyEdits,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
	type TableView,
} from 'ui-sdk-table-core'
import { createTableController } from 'ui-sdk-table-solid'
import { Table } from 'ui-sdk-table-solid/reference'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

export default function HistoryUndo() {
	const [rows, setRows] = createSignal<Room[]>([
		{ id: 'r1', room: 'Oak', seats: 8 },
		{ id: 'r2', room: 'Pine', seats: 12 },
		{ id: 'r3', room: 'Birch', seats: 4 },
	])
	const [last, setLast] = createSignal('Nothing yet.')

	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	// The steps are no state of the view, so they are read again when the view changes.
	const steps = createMemo(() => {
		if (!view()) return ''
		const { entries, position } = controller.getHistory()
		return `Step ${position} of ${entries.length}`
	})

	// An undo comes as an edit with the reason `undo`: `applyEdits` needs no other code for it.
	function onCellEdit(edits: readonly CellEdit<Room>[], details: TableEditDetails) {
		setRows((current) => applyEdits(current, edits))
		setLast(
			`${details.reason}: ${edits.map((edit) => `${edit.row.room} ${String(edit.value)}`).join(', ')}`,
		)
	}

	function addSeat() {
		for (const row of rows()) void controller.editCell(row.id, 'seats', row.seats + 1)
	}

	return (
		<>
			<div>
				<Button onClick={addSeat}>Add a seat</Button>
				<Button disabled={!view()?.canUndo} onClick={() => controller.undo()}>
					Undo
				</Button>
				<Button disabled={!view()?.canRedo} onClick={() => controller.redo()}>
					Redo
				</Button>
			</div>
			<Table
				rows={rows()}
				columns={columns}
				controller={controller}
				editable
				history
				aria-label="Meeting rooms"
				onCellEdit={onCellEdit}
			/>
			<p role="status">
				{steps()}. Last report: {last()}
			</p>
		</>
	)
}
```

Press Add a seat to give each room one more seat. Press Undo three times to restore the original counts, then Redo to repeat the first change.

## Turn it on

`history` on the table, or `sheet`. The default limits are `{ limit: 100, maxCells: 100000 }`; pass an object as `history` to change them.

## How an undo reaches the owner

- An undo is a report to the cell edit listener with the reason `undo` (a redo: `redo`), with the old values as `value`. An owner that puts edits into its rows with `applyEdits` needs no code for undo.
- `details.cancel()` refuses an undo as it refuses an edit, and the step stays. The table says so.
- An undo runs no `parse` and no schema. It puts back what the data held.
- A cell whose row or column left the table is skipped and counted in the announcement. A step with no cell left is dropped. Rows need stable ids.
- An undo of a row that the sort moved finds the row. An undo of a row far away in a row window scrolls to it.

## What a step is

- One report that no listener refused: one edit, one paste, one cut, one clear, one fill, one `editCell`, one change of formats.
- Typing in an open editor is no step. There, Control+Z is the text field's.
- Sort, filter, column moves and selection are not in the history.
- A step with more cells than `maxCells` empties the history, and the table says so.
- While a check of a slow server runs, a key does nothing and `undo()` throws. The step is there after the answer.

## Another document

Call `controller.clearHistory()` when the rows become another document. With `manualPage`, another page, sort or filter empties the history.

## Read the steps

`controller.getHistory()` returns `{ entries, position }`. Each entry has `id`, `reason`, `source`, `cells` (how many cells got a new value), `formats` and `formulas` (whether the step changed them). The view has `canUndo` and `canRedo` for the buttons.

## Keys

| Key | On a cell, with `history` |
| --- | --- |
| Control or Command with Z | Undo |
| Control or Command with Y, or with Shift+Z | Redo |

The keys act on a cell only. In the editor and in a control inside a cell, Control+Z is the field's.

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=sheet).

## Names

- `undo` and `redo` throw with the reason: no history, nothing to undo, a refused report, a check that runs.
- **Types:** `TableStepReason`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, callbacks and JSX children, see the [Solid API reference](./api-solid.md).
