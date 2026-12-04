<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Sprint = { id: string; sprint: number | null; starts: string; team: string }

const columns: ColumnDef<Sprint>[] = [
	{ id: 'sprint', header: 'Sprint', format: 'integer' },
	{ id: 'starts', header: 'Starts' },
	{ id: 'team', header: 'Team' },
]

const rows = shallowRef<Sprint[]>([
	{ id: 's1', sprint: 14, starts: '2027-03-01', team: 'Atlas' },
	{ id: 's2', sprint: 15, starts: '2027-03-15', team: 'Atlas' },
	{ id: 's3', sprint: null, starts: '', team: '' },
	{ id: 's4', sprint: null, starts: '', team: '' },
	{ id: 's5', sprint: null, starts: '', team: '' },
	{ id: 's6', sprint: null, starts: '', team: '' },
])
const last = shallowRef('')

// A fill is one report with the reason `fill`, however many cells it gives values.
function onCellEdit(edits: readonly CellEdit<Sprint>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.length} cells`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		aria-label="Sprint calendar"
		@cell-edit="onCellEdit"
	/>
	<p>Last report: {{ last || 'none yet' }}</p>
</template>
