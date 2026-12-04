<script setup lang="ts">
import { applyEdits, Table, type CellEdit } from 'ui-sdk-table-vue'
import { shallowRef } from 'vue'
import { columns, LABEL, people, ROW_HEIGHT, type Person } from './scenario'

const rows = shallowRef<readonly Person[]>(people)

function onCellEdit(edits: readonly CellEdit<Person>[]) {
	rows.value = applyEdits(rows.value, edits)
}
</script>

<template>
	<div class="scroller render-frame">
		<Table
			:rows="rows"
			:columns="columns"
			:row-height="ROW_HEIGHT"
			row-window
			sticky-header
			editable
			:aria-label="LABEL"
			@cell-edit="onCellEdit"
		/>
	</div>
</template>
