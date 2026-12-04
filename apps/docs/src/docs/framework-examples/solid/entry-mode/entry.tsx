import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal } from 'solid-js'
import { applyEdits, cellKey, cellValue, type CellEdit, type ColumnDef } from '@ui-sdk-table/core'
import { type CellAttrsContext } from '@ui-sdk-table/core/reference'
import { Table } from '@ui-sdk-table/solid/reference'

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
