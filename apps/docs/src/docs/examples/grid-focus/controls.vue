<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { reactive } from 'vue'

type Task = { id: string; task: string; owner: string }

const columns: ColumnDef<Task>[] = [
	{ id: 'task', header: 'Task' },
	{ id: 'note', header: 'Note' },
	{ id: 'owner', header: 'Owner' },
]

const tasks: Task[] = [
	{ id: 't1', task: 'Order paper', owner: 'Ada' },
	{ id: 't2', task: 'Book the room', owner: 'Ben' },
	{ id: 't3', task: 'Send the invites', owner: 'Cleo' },
	{ id: 't4', task: 'Print the badges', owner: 'Dev' },
]

// The notes are the page's own state; the field is a control inside the cell.
const notes = reactive<Record<string, string>>({ t1: 'A4, two boxes', t3: 'By Friday' })
</script>

<template>
	<Table :rows="tasks" :columns="columns" aria-label="Tasks with notes">
		<template #col-note="{ row }">
			<input v-model="notes[row.id]" :aria-label="`Note for ${row.task}`" class="note" />
		</template>
	</Table>
</template>

<style scoped>
.note {
	inline-size: 12em;
	font: inherit;
}
</style>
