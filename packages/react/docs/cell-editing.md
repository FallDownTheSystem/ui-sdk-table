# Editing

Let a person change the value of a cell, check it first, and put it into your rows.

The table never writes a row. It reports the edits, and the app decides whether to apply them to its rows. `applyEdits` does that for plain rows.

```tsx title="prices.tsx"
'use client'

import { useState } from 'react'
import { Table } from 'ui-sdk-table-react/reference'
import { applyEdits, type ColumnDef, type StandardSchemaV1 } from 'ui-sdk-table-core'

type Product = { id: string; name: string; price: number; stock: number }

function check(test: (value: unknown) => string | undefined): StandardSchemaV1 {
	return {
		'~standard': {
			version: 1,
			vendor: 'example',
			validate: (value) => {
				const message = test(value)
				return message === undefined ? { value } : { issues: [{ message }] }
			},
		},
	}
}

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'decimal',
		numberKeyboard: true,
		schema: check((value) =>
			typeof value === 'number' && value >= 0 ? undefined : 'A price is a number, zero or more.',
		),
	},
	{
		id: 'stock',
		header: 'In stock',
		format: 'integer',
		numberKeyboard: true,
		schema: check((value) =>
			Number.isInteger(value) && Number(value) >= 0 ? undefined : 'Stock is a whole number.',
		),
	},
]

const initialRows: Product[] = [
	{ id: 'p1', name: 'Green tea', price: 6.5, stock: 40 },
	{ id: 'p2', name: 'Dark coffee', price: 9.9, stock: 12 },
	{ id: 'p3', name: 'Oat cookies', price: 3.2, stock: 75 },
]

export default function Prices() {
	const [rows, setRows] = useState<Product[]>(initialRows)
	const [last, setLast] = useState('Nothing edited yet.')
	return (
		<>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Prices"
				editable
				onCellEdit={(edits, details) => {
					setRows((current) => applyEdits(current, edits))
					const [edit] = edits
					if (edit)
						setLast(
							`${edit.row.name}: ${edit.column.header} ${String(edit.previous)} to ${String(edit.value)}, by ${details.reason}`,
						)
				}}
			/>
			<p role="status">{last}</p>
		</>
	)
}
```

Double-press a price, type 7, and press Enter. The line under the table says what changed. Type -1 and the editor stays open with the reason. Product names cannot be edited.

## Turn it on

- `editable` on the table lets a person edit every cell. `editable` on a column says otherwise for its cells: `false`, or a function `(row) => boolean` for some rows.
- The core `onCellEdit` callback gets `(edits, details)`. Each edit has `rowId`, `columnId`, `row` (your object, as it was before), `column`, `value` and `previous`. `details.reason` says how it came: `enter-key`, `tab-key`, `focus-out`, `paste` or `imperative`. `details.cancel()` refuses the edit.
- `applyEdits(rows, edits, getRowId?)` returns a new array with a new object for each row that changed. The other rows stay the same objects. It finds the row of an edit by its object, and by its id when the object was replaced already. Pass the `getRowId` of the table when it has one. It reads the top level only: the child rows of a tree need your own code.

## Keys

| Key | On a cell that can be edited |
| --- | --- |
| Enter, F2 or a double press | Opens the editor with the value |
| A character | Opens the editor with that character |
| Enter in the editor | Saves, and focus goes back to the cell |
| Tab, Shift+Tab in the editor | Saves and goes to the next or the cell before |
| Escape in the editor | Closes it and puts the value back |
| A press elsewhere | Saves |

The arrows in the editor move the caret. Without an editor, Tab leaves the table; in the [entry mode](./cell-editing.md#an-entry-mode-with-save-and-cancel) it goes to the next cell that can be edited.

## Check a value

A text becomes a value in two steps:

1. `parse(text, row)` of the column makes the value. Without it, the value that the cell holds now decides: a number stays a number, a boolean a boolean, a date a date, and anything else gets the text. An empty text empties a number or a date.
2. `schema` of the column checks the value. Any Standard Schema works: Zod, Valibot, ArkType. A refusal keeps the editor open with the message of the schema.

A check can answer with a promise. The editor then waits (`data-checking`), and Escape takes the edit back.

`numberKeyboard: true` on a column gives the field of its editor `inputmode="decimal"`, so a phone shows its number keyboard. The field stays a text field and never `type="number"`.

## Your own editor

In the [reference implementation](./reference-implementation.md), `editor` and `edit-{column id}` replace the built-in editor for every column or just one. They get `row`, `column`, `value`, `text`, `error`, `checking`, `mode`, `typed`, `inputMode`, `save(value, event)` and `cancel()`. The control must take focus itself. A `save` goes through the same check as the field of the table.

## From code

`controller.editCell(rowId, columnId, value)` gives a cell a value with the check of its column, and reports it with the reason `imperative`. It throws with the reason when the value is refused. `startEdit` opens the editor of a cell in view, and `cancelEdit` closes it.

## An entry mode with Save and Cancel

`entry` turns the table into a form for many cells at once: a person moves with Tab and types. Turn it on and off from your own Edit button; while it is on, cells can be edited as with `editable`, unless `editable` is false or a column says otherwise.

```tsx title="entry.tsx"
'use client'

import { useState, useMemo } from 'react'
import { Table } from 'ui-sdk-table-react/reference'
import { applyEdits, cellKey, type CellEdit, type ColumnDef } from 'ui-sdk-table-core'
import { Button } from '@ui-sdk/react/button'

type Shift = { id: string; person: string; day: string; hours: number; note: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'person', header: 'Person', editable: false },
	{ id: 'day', header: 'Day' },
	{ id: 'hours', header: 'Hours', format: 'decimal', numberKeyboard: true },
	{ id: 'note', header: 'Note' },
]

const initialRows: Shift[] = [
	{ id: 's1', person: 'Kofi', day: 'Monday', hours: 8, note: '' },
	{ id: 's2', person: 'Ines', day: 'Tuesday', hours: 6.5, note: 'Late start' },
	{ id: 's3', person: 'Tomas', day: 'Friday', hours: 4, note: '' },
]

const styles = `
.demo-cell-editing-entry [data-entry] td[data-editable] {
	box-shadow: inset 0 -1px 0 #94a3b8;
	cursor: text;
}

.demo-cell-editing-entry td[data-changed] {
	background: #fef9c3;
	color: #18181b;
}
`

export default function Entry() {
	const [rows, setRows] = useState<Shift[]>(initialRows)
	const [editing, setEditing] = useState(false)
	const [last, setLast] = useState('Nothing saved yet.')
	const [draft, setDraft] = useState(new Map<string, CellEdit<Shift>>())
	const shown = useMemo(
		() => (draft.size ? applyEdits(rows, [...draft.values()]) : rows),
		[rows, draft],
	)
	function cancel() {
		setDraft(new Map())
		setEditing(false)
	}
	function save() {
		setRows(shown)
		setLast(`Saved ${draft.size} ${draft.size === 1 ? 'cell' : 'cells'}.`)
		cancel()
	}
	return (
		<div className="demo-cell-editing-entry">
			<style>{styles}</style>
			<div>
				{editing ? (
					<>
						<Button onClick={save}>Save</Button>
						<Button onClick={cancel}>Cancel</Button>
						<span>{draft.size} changed</span>
					</>
				) : (
					<Button onClick={() => setEditing(true)}>Edit</Button>
				)}
			</div>
			<Table
				rows={shown}
				columns={columns}
				aria-label="Shifts"
				entry={editing}
				cellAttrs={(cell) =>
					cell.kind === 'cell' && draft.has(cellKey(cell.node.id, cell.column.id))
						? { 'data-changed': '' }
						: undefined
				}
				onCellEdit={(edits) =>
					setDraft((before) => {
						const next = new Map(before)
						for (const edit of edits) {
							const key = cellKey(edit.rowId, edit.columnId)
							const original = before.get(key)?.previous ?? edit.previous
							if (Object.is(original, edit.value)) next.delete(key)
							else next.set(key, { ...edit, previous: original })
						}
						return next
					})
				}
			/>
			<p role="status">{last}</p>
		</div>
	)
}
```

Press Edit, then press a day: its editor opens. Type Sunday and press Tab: the day is saved and focus goes to the hours, where typing 7 replaces the value. Press Tab, then Save. Cancel puts every cell back.

- **Tab and Shift+Tab** on a cell and in the editor go to the next and the previous cell that can be edited, in reading order and across the rows. They pass over a cell that cannot be edited, a group row and a column that leads. From the last such cell Tab leaves the table, and from the first Shift+Tab: the table is never a trap. Inside a selected range of more than one cell, Tab walks the range.
- **One press** on a cell that can be edited opens its editor. A press with Shift, Control, Command or Alt, and a drag, keep their meaning, also with `cellSelection`.
- **A character** on a cell replaces its value, and Tab, Enter or a press elsewhere saves it, as without the mode.
- The root has `data-entry`, so a style can show which cells take input: `[data-entry] [data-editable]`.

Keep a draft when the app needs Save and Cancel: display the rows with pending edits applied, commit them on Save, and discard them on Cancel. The example above shows how to keep this state in your framework. If the table accepts formulas, draft `cellFormulas` alongside the values so cancelling restores both.

## Attributes

- `data-entry` on the root in the entry mode.
- `data-editable` on a cell that can be edited, `data-editing` while its editor is open, `data-checking` while a check runs.
- The editor is `[data-slot='table-editor']`, with `aria-invalid` and `data-invalid` after a refusal. Its name is "Edit Price" (message `editCell`).
- The reason of a refusal is `[data-slot='table-edit-error']`, which the editor names with `aria-errormessage`.

## Names

- **Exports:** `applyEdits`, `cellValue`, `emptyValue`, and the types `TableEditDetails`, `TableEditReason`, `StandardSchemaV1`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, callbacks and render functions, see the [React API reference](./api-react.md).

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=edit).
