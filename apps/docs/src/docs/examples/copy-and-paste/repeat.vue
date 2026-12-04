<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Rota = { id: string; name: string; mon: string; tue: string; wed: string; thu: string }

const days = ['mon', 'tue', 'wed', 'thu'] as const
const columns: ColumnDef<Rota>[] = [
	{ id: 'name', header: 'Name', editable: false },
	...days.map((id) => ({ id, header: id[0]!.toUpperCase() + id.slice(1) })),
]

const rows = shallowRef<Rota[]>([
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Late', wed: 'Early', thu: 'Late' },
	{ id: 'tomas', name: 'Tomas', mon: '', tue: '', wed: '', thu: '' },
	{ id: 'maya', name: 'Maya', mon: '', tue: '', wed: '', thu: '' },
	{ id: 'leo', name: 'Leo', mon: 'Off', tue: 'Off', wed: 'Off', thu: 'Off' },
])
</script>

<template>
	<!-- In a sheet, a block that fits the selected cells a whole number of times fills them. -->
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		aria-label="Shift rota"
		@cell-edit="(edits: readonly CellEdit<Rota>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
