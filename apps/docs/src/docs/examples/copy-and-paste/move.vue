<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Slot = { id: string; time: string; hall: string; garden: string }

const columns: ColumnDef<Slot>[] = [
	{ id: 'time', header: 'Time', editable: false },
	{ id: 'hall', header: 'Main hall' },
	{ id: 'garden', header: 'Garden room' },
]

const rows = shallowRef<Slot[]>([
	{ id: 's1', time: '09:00', hall: 'Opening', garden: '' },
	{ id: 's2', time: '10:00', hall: 'Kofi: Data', garden: '' },
	{ id: 's3', time: '11:00', hall: 'Ines: Design', garden: '' },
	{ id: 's4', time: '12:00', hall: 'Lunch', garden: 'Lunch' },
	{ id: 's5', time: '13:00', hall: '', garden: '' },
])
const log = shallowRef<string[]>([])

// A cut is a report with the reason `cut` that empties the cells; the paste after it is a second report.
function onCellEdit(edits: readonly CellEdit<Slot>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	log.value = [`${details.reason}: ${edits.length} cells`, ...log.value].slice(0, 3)
}
</script>

<template>
	<!-- `sheet` turns on the cut key, Delete, and the repeat of a block. -->
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		aria-label="Talks of the day"
		@cell-edit="onCellEdit"
	/>
	<ol aria-label="Reports" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
</template>

<style scoped>
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 4.8em;
}
</style>
