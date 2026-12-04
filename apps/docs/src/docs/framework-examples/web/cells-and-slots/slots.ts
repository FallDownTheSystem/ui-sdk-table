import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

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

export default function mount(host: HTMLElement) {
	const style = document.createElement('style')
	style.textContent = `.task-state { text-align: center } .task-state mark { padding: 2px 8px; border-radius: 999px; background: light-dark(#e4e4e7, #3a3937); color: light-dark(#18181b, #e4e4e7); font-size: 13px } .task-state [data-state='done'] { background: light-dark(#dcfce7, #1a3a2a); color: light-dark(#14532d, #86efac) } .task-state [data-state='doing'] { background: light-dark(#e0e7ff, #293759); color: light-dark(#1e3a8a, #a5b4fc) }`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Task>
	table.setAttribute('aria-label', 'Tasks of the week')
	table.rows = tasks
	table.columns = columns
	table.cellAttrs = (cell) =>
		cell.kind === 'cell' && cell.column.id === 'state' ? { class: 'task-state' } : undefined
	table.renderers = {
		'col-state': ({ row }) => {
			const mark = document.createElement('mark')
			mark.dataset.state = row.state
			mark.textContent = STATES[row.state]
			return mark
		},
		'header-hours': ({ label }) => `${label} (sum below)`,
		'foot-title': () => 'All tasks',
		empty: () => 'No task this week.',
	}

	host.append(table)
}
