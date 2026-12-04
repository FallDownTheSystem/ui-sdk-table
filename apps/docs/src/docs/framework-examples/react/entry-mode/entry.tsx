'use client'

import { useState, useMemo } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, cellKey, type CellEdit, type ColumnDef } from '@ui-sdk-table/core'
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
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}

.demo-cell-editing-entry td[data-changed] {
	background: light-dark(#fef9c3, #453817);
	color: light-dark(#18181b, #e4e4e7);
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
