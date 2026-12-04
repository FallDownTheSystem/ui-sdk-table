<script setup lang="ts">
import { applyEdits, Table, type CellEdit } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'
import { people, sceneProps, type Person } from './scenario'

const rows = shallowRef<readonly Person[]>(people)

function onCellEdit(edits: readonly CellEdit<Person>[]) {
	rows.value = applyEdits(rows.value, edits)
}
</script>

<template>
	<div class="scroller render-frame">
		<Table v-bind="sceneProps" :rows="rows" @cell-edit="onCellEdit" />
	</div>
</template>
