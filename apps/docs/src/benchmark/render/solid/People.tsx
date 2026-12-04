import { createSignal } from 'solid-js'
import { applyEdits, type CellEdit } from 'ui-sdk-table-core'
import { Table } from 'ui-sdk-table-solid/reference'
import { columns, LABEL, people, ROW_HEIGHT, type Person } from '../scenario'

export default function People() {
	const [rows, setRows] = createSignal<readonly Person[]>(people)

	function onCellEdit(edits: readonly CellEdit<Person>[]) {
		setRows((current) => applyEdits(current, edits))
	}

	return (
		<div class="scroller render-frame">
			<Table
				rows={rows()}
				columns={columns}
				rowHeight={ROW_HEIGHT}
				rowWindow
				stickyHeader
				editable
				aria-label={LABEL}
				onCellEdit={onCellEdit}
			/>
		</div>
	)
}
