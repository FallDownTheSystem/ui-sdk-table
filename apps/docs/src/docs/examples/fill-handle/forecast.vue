<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Line = {
	id: string
	line: string
	jan: number | null
	feb: number | null
	mar: number | null
	apr: number | null
	may: number | null
}

const months = ['jan', 'feb', 'mar', 'apr', 'may'] as const
const columns: ColumnDef<Line>[] = [
	{ id: 'line', header: 'Line', editable: false },
	...months.map((id) => ({
		id,
		header: id[0]!.toUpperCase() + id.slice(1),
		format: 'integer' as const,
	})),
]

const rows = shallowRef<Line[]>([
	{ id: 'subs', line: 'Subscribers', jan: 1200, feb: 1350, mar: null, apr: null, may: null },
	{ id: 'churn', line: 'Cancelled', jan: 40, feb: 40, mar: null, apr: null, may: null },
	{ id: 'tickets', line: 'Tickets', jan: 310, feb: 290, mar: null, apr: null, may: null },
])
</script>

<template>
	<!-- `sheet` gives the handle, Control+D and Control+R, and an undo of the fill. -->
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		locale="en-US"
		aria-label="Growth forecast"
		@cell-edit="(edits: readonly CellEdit<Line>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
