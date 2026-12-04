<script setup lang="ts">
import { Table, type ColumnDef, type RowAttrsContext } from '@ui-sdk-table/vue'

type Task = { id: string; title: string; state: 'todo' | 'doing' | 'done' }

const tasks: Task[] = [
	{ id: 't1', title: 'Write the brief', state: 'done' },
	{ id: 't2', title: 'Book the venue', state: 'doing' },
	{ id: 't3', title: 'Send invitations', state: 'todo' },
	{ id: 't4', title: 'Order catering', state: 'todo' },
	{ id: 't5', title: 'Print badges', state: 'done' },
]

const columns: ColumnDef<Task>[] = [
	{ id: 'title', header: 'Task' },
	{ id: 'state', header: 'State' },
]

// A `data-*` name of your own passes; `data-selected` would be dropped.
const rowAttrs = (context: RowAttrsContext<Task>) =>
	context.kind === 'row' ? { 'data-state': context.row.state } : undefined
</script>

<template>
	<Table
		:rows="tasks"
		:columns="columns"
		:row-attrs="rowAttrs"
		selection="multiple"
		aria-label="Tasks for the launch"
	/>
</template>

<style scoped>
:deep(tr[data-state='done']) {
	color: light-dark(#71717a, #a1a1aa);
	text-decoration: line-through;
}
:deep(tr[data-state='doing']) {
	background: light-dark(#fef9c3, #453817);
}
:deep(tr[data-selected]) {
	outline: 2px solid royalblue;
}
</style>
