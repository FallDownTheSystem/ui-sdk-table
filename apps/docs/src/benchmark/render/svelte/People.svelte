<script lang="ts">
	import { applyEdits, type CellEdit } from 'ui-sdk-table-core'
	import { Table } from 'ui-sdk-table-svelte/reference'
	import { columns, LABEL, people, ROW_HEIGHT, type Person } from '../scenario'

	let rows = $state.raw<readonly Person[]>(people)

	function onCellEdit(edits: readonly CellEdit<Person>[]) {
		rows = applyEdits(rows, edits)
	}
</script>

<div class="scroller render-frame">
	<Table
		{rows}
		{columns}
		rowHeight={ROW_HEIGHT}
		rowWindow
		stickyHeader
		editable
		aria-label={LABEL}
		{onCellEdit}
	/>
</div>
