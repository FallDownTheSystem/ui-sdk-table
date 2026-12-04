'use client'

import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'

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

const styles = `
.demo-cells-and-slots-slots .state {
	text-align: center;
}

.demo-cells-and-slots-slots mark {
	padding: 2px 8px;
	border-radius: 999px;
	background: light-dark(#e4e4e7, #3a3937);
	color: light-dark(#18181b, #e4e4e7);
	font-size: 13px;
}

.demo-cells-and-slots-slots mark[data-state='done'] {
	background: light-dark(#dcfce7, #1a3a2a);
	color: light-dark(#14532d, #86efac);
}

.demo-cells-and-slots-slots mark[data-state='doing'] {
	background: light-dark(#e0e7ff, #293759);
	color: light-dark(#1e3a8a, #a5b4fc);
}
`

export default function Slots() {
	return (
		<div className="demo-cells-and-slots-slots">
			<style>{styles}</style>
			<Table
				rows={tasks}
				columns={columns}
				aria-label="Tasks of the week"
				cellAttrs={(cell) =>
					cell.kind === 'cell' && cell.column.id === 'state' ? { className: 'state' } : undefined
				}
				slots={{
					'col-state': ({ row }) => <mark data-state={row.state}>{STATES[row.state]}</mark>,
					'header-hours': ({ label }) => `${label} (sum below)`,
					'foot-title': () => 'All tasks',
					empty: () => 'No task this week.',
				}}
			/>
		</div>
	)
}
