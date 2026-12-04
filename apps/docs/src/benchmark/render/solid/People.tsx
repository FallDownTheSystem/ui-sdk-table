import { createSignal } from 'solid-js'
import { applyEdits, type CellEdit } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'
import { people, sceneProps, type Person } from '../scenario'

export default function People() {
	const [rows, setRows] = createSignal<readonly Person[]>(people)

	function onCellEdit(edits: readonly CellEdit<Person>[]) {
		setRows((current) => applyEdits(current, edits))
	}

	return (
		<div class="scroller render-frame">
			<Table {...sceneProps} rows={rows()} onCellEdit={onCellEdit} />
		</div>
	)
}
