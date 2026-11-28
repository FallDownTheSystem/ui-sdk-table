<script lang="ts">
	import type { CellSlotProps, HeaderSlotProps } from 'ui-sdk-table-core/reference'
	import type { ColumnDef } from 'ui-sdk-table-core'
	import { Table } from 'ui-sdk-table-svelte/reference'

	type Task = {
		id: string
		title: string
		owner: string
		state: 'todo' | 'doing' | 'done'
		hours: number
	}

	const tasks: Task[] = [
		{ id: 't1', title: 'Write the release notes', owner: 'Ada', state: 'doing', hours: 3 },
		{ id: 't2', title: 'Fix the login page', owner: 'Tomas', state: 'done', hours: 5 },
		{ id: 't3', title: 'Plan the next sprint', owner: 'Maya', state: 'todo', hours: 2 },
	]

	const STATES = { todo: 'To do', doing: 'Doing', done: 'Done' }

	const columns: ColumnDef<Task>[] = [
		{ id: 'title', header: 'Task' },
		{ id: 'owner', header: 'Owner' },
		{ id: 'state', header: 'State' },
		{ id: 'hours', header: 'Hours', format: 'integer', aggregate: 'sum' },
	]
</script>

{#snippet stateCell({ row }: CellSlotProps<Task>)}
	<mark data-state={row.state}>{STATES[row.state]}</mark>
{/snippet}
{#snippet hoursHeader({ label }: HeaderSlotProps<Task>)}{label} (sum below){/snippet}
{#snippet footer()}All tasks{/snippet}
{#snippet empty()}No task this week.{/snippet}
<div class="tasks">
	<Table rows={tasks} {columns} aria-label="Tasks of the week"
		cellAttrs={(cell) => cell.kind === 'cell' && cell.column.id === 'state' ? { class: 'state' } : undefined}
		snippets={{ 'col-state': stateCell, 'header-hours': hoursHeader, 'foot-title': footer, empty }} />
</div>

<style>
	mark {
		padding: 2px 8px;
		border-radius: 999px;
		background: #e4e4e7;
		color: #18181b;
		font-size: 13px;
	}

	mark[data-state='done'] {
		background: #dcfce7;
		color: #14532d;
	}

	mark[data-state='doing'] {
		background: #e0e7ff;
		color: #1e3a8a;
	}

	.tasks :global(.state) {
		text-align: center;
	}
</style>
