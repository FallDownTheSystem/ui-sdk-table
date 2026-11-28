# History

Let a person take a change back with Control+Z and put it on again with Control+Y.

Use it in any table that a person edits. It needs no code in the owner beyond `applyEdits`.

```tsx title="undo.tsx"
'use client'

import { useEffect, useState } from 'react'
import { createTableController } from 'ui-sdk-table-react'
import { Table } from 'ui-sdk-table-react/reference'
import { applyEdits, type ColumnDef, type TableView } from 'ui-sdk-table-core'
import { Button } from '@ui-sdk/react/button'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const initialRows: Room[] = [
	{ id: 'r1', room: 'Oak', seats: 8 },
	{ id: 'r2', room: 'Pine', seats: 12 },
	{ id: 'r3', room: 'Birch', seats: 4 },
]

export default function Undo() {
	const [rows, setRows] = useState<Room[]>(initialRows)
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const [last, setLast] = useState('Nothing yet.')
	const history = view && controller.getHistory()
	const steps = history ? `Step ${history.position} of ${history.entries.length}` : ''
	function addSeat() {
		for (const row of rows) void controller.editCell(row.id, 'seats', row.seats + 1)
	}
	return (
		<>
			<div>
				<Button onClick={() => addSeat()}>Add a seat</Button>
				<Button disabled={!view?.canUndo} onClick={() => controller.undo()}>
					Undo
				</Button>
				<Button disabled={!view?.canRedo} onClick={() => controller.redo()}>
					Redo
				</Button>
			</div>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Meeting rooms"
				controller={controller}
				editable
				history
				onCellEdit={(edits, details) => {
					setRows((current) => applyEdits(current, edits))
					setLast(
						`${details.reason}: ${edits.map((edit) => `${edit.row.room} ${String(edit.value)}`).join(', ')}`,
					)
				}}
			/>
			<p role="status">
				{steps}. Last report: {last}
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

For props, callbacks and render functions, see the [React API reference](./api-react.md).
