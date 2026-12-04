<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Task = { id: string; task: string; owner: string; status: string }

const columns: ColumnDef<Task>[] = [
	{ id: 'task', header: 'Task' },
	{ id: 'owner', header: 'Owner' },
	{ id: 'status', header: 'Status' },
]

const rows = shallowRef<Task[]>([
	{ id: 't1', task: 'Draft the brief', owner: 'Ines', status: 'Open' },
	{ id: 't2', task: 'Book the venue', owner: '', status: '' },
	{ id: 't3', task: 'Order badges', owner: '', status: '' },
	{ id: 't4', task: 'Send invites', owner: '', status: '' },
])
</script>

<template>
	<!-- A column never takes the values of its neighbour here: the fill goes down or up only. -->
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		fill-handle="vertical"
		aria-label="Event tasks"
		@cell-edit="(edits: readonly CellEdit<Task>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
