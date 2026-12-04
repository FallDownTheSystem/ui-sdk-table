<script lang="ts">
	import { applyEdits, type CellEdit } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { people, sceneProps, type Person } from '../scenario'

	let rows = $state.raw<readonly Person[]>(people)

	function onCellEdit(edits: readonly CellEdit<Person>[]) {
		rows = applyEdits(rows, edits)
	}
</script>

<div class="scroller render-frame">
	<Table {...sceneProps} {rows} {onCellEdit} />
</div>
