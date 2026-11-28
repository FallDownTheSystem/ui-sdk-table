'use client'

import { Table } from 'ui-sdk-table-react/reference'
import type { ColumnDef } from 'ui-sdk-table-core'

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
	background: #e4e4e7;
	color: #18181b;
	font-size: 13px;
}

.demo-cells-and-slots-slots mark[data-state='done'] {
	background: #dcfce7;
	color: #14532d;
}

.demo-cells-and-slots-slots mark[data-state='doing'] {
	background: #e0e7ff;
	color: #1e3a8a;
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
