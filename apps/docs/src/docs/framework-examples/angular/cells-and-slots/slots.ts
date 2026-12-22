import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-cells-and-slots-slots',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table, TableSlot],
	styles: `
		@scope (.angular-cells-and-slots-slots) {
			mark {
				padding: 2px 8px;
				border-radius: 999px;
				background: light-dark(#e4e4e7, #3a3937);
				color: light-dark(#18181b, #e4e4e7);
				font-size: 13px;
			}

			mark[data-state='done'] {
				background: light-dark(#dcfce7, #1a3a2a);
				color: light-dark(#14532d, #86efac);
			}

			mark[data-state='doing'] {
				background: light-dark(#e0e7ff, #293759);
				color: light-dark(#1e3a8a, #a5b4fc);
			}
		}
	`,
	template: `
		<div class="angular-cells-and-slots-slots">
			<table
				uiReferenceTable
				aria-label="Tasks of the week"
				[rows]="tasks"
				[columns]="columns"
				[cellAttrs]="cellAttrs"
			>
				<ng-template uiTableSlot="col-state" [uiTableSlotRows]="tasks" let-cell>
					<mark [attr.data-state]="cell.row.state">{{ states[cell.row.state] }}</mark>
				</ng-template>
				<ng-template uiTableSlot="header-hours" let-header
					>{{ header.label }} (sum below)</ng-template
				>
				<ng-template uiTableSlot="foot-title">All tasks</ng-template>
				<ng-template uiTableSlot="empty">No task this week.</ng-template>
			</table>
		</div>
	`,
})
export default class TasksTable {
	readonly tasks = tasks
	readonly columns = columns
	readonly states = STATES
	readonly cellAttrs = (cell: CellAttrsContext<Task>) =>
		cell.kind === 'cell' && cell.column.id === 'state' ? { class: 'state' } : undefined
}
