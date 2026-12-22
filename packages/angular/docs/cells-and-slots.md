# Cells and slots

Put your own content in a header, a cell, a footer or the empty table, and give rows and cells your own attributes.

When composing the parts yourself, put your content inside the cell part. The [reference implementation](./reference-implementation.md) also lets you replace content by name. For example, `col-state` replaces only the cells of the `state` column; all other data cells still show their formatted text.

Put a template in the reference `Table`, for example `<ng-template uiTableSlot="col-state" let-cell><mark>{{ cell.text }}</mark></ng-template>`. `let-cell` holds what the last column of the list below names.

```angular-ts title="slots.ts"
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
```

The State column shows a badge from its own slot. The Hours header has its own text, and the footer shows the sum under it.

## The slots

| Content name | Fills | Gets |
| --- | --- | --- |
| `cell`, `col-{column id}` | A body cell | `row`, `node`, `column`, `value`, `text`, `format`, `selected`, `expanded`, `expandable`, `level`, `pinned`, `toggleSelected`, `toggleExpanded`, `formula` |
| `header`, `header-{column id}` | A header cell | `column`, `label`, `leaf`, `sort`, `sortIndex`, `toggleSort`, `pin`, `selectColumn`, `formula` |
| `foot`, `foot-{column id}` | A footer cell | `column`, `value`, `text`, `totals`, `aggregate`, `setAggregate` |
| `group` | The label cell of a group row | See [Groups and totals](./groups-and-totals.md) |
| `group-total`, `group-total-{column id}` | A cell of a group row under a column | See [Groups and totals](./groups-and-totals.md) |
| `detail` | The detail row of a row | `row`, `node`, `toggleExpanded` |
| `editor`, `edit-{column id}` | The editor of a cell | See [Editing](./cell-editing.md) |
| `empty` | The body, when no row passes the filters | Nothing |
| `loading` | The body, while `loading` is set and the table has no rows | Nothing |

A column-specific name wins over the general name: `col-state` wins over `cell`.

- `text` is the value with the format of the cell, else of its column. Show `text` unless the cell needs more.
- `row` is your own row object. `node` is the place of the row in the table: its `id`, its `depth` and its `parentId`.
- A header slot of a sortable column replaces the sort button too. Call `toggleSort(event)` from your own button, and pass the event: the table reads the Shift key from it.

## Attributes of rows and cells

`rowAttrs`, `cellAttrs` and `sectionAttrs` give attributes to the elements that the table renders, such as a class or a `data-*` attribute of your own.

- `rowAttrs(context)` gets the kind of the row: `header`, `letters`, `row`, `group`, `detail`, `foot` or `empty`, with the row or the group.
- `cellAttrs(context)` gets the kind of the cell: `header`, `letter`, `cell`, `group`, `group-total`, `detail`, `foot` or `empty`, with the column and the row.
- `sectionAttrs` is an object with `head`, `body` and `foot`.

The table spreads these first and its own attributes after them. A caller cannot replace a part prop (`value`, `index`, `row`, `col`, `colspan`), a role, a `tabindex` or a state attribute of the table (`aria-*` and the `data-*` attributes of the table). Such a name in the answer is left out.

The table calls `rowAttrs` when it renders its rows, not for a new selection or a new active cell. Show such state with the attributes of the table, such as `aria-selected`. Pass the same function while its answers stay the same: a new function renders every row again.

## Names

- **Attribute types:** `RowAttrsContext`, `CellAttrsContext`, `PartAttrs`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [More tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=more).
