import {
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, cellKey, cellValue, type CellEdit, type ColumnDef } from '@ui-sdk-table/core'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import type { TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Shift = { id: string; person: string; day: string; hours: number; note: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'person', header: 'Person', editable: false },
	{ id: 'day', header: 'Day' },
	{ id: 'hours', header: 'Hours', format: 'decimal', numberKeyboard: true },
	{ id: 'note', header: 'Note' },
]

@Component({
	selector: 'app-entry-mode-entry',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-cell-editing-entry) {
			[data-entry] td[data-editable] {
				box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
				cursor: text;
			}

			td[data-changed] {
				background: light-dark(#fef9c3, #453817);
			}
		}
	`,
	template: `
		<div class="angular-cell-editing-entry">
			<div>
				@if (editing()) {
					<button uiButton (click)="save()">Save</button>
					<button uiButton (click)="cancel()">Cancel</button>
					<span>{{ changes().size }} changed</span>
				} @else {
					<button uiButton (click)="editing.set(true)">Edit</button>
				}
			</div>
			<table
				uiReferenceTable
				aria-label="Shifts"
				[rows]="draftRows()"
				[columns]="columns"
				[entry]="editing()"
				[cellAttrs]="cellAttrs()"
				(cellEdit)="edit($event)"
			></table>
			<p role="status">{{ last() }}</p>
		</div>
	`,
})
export default class ShiftsTable {
	readonly columns = columns
	// The rows are yours. The draft holds the edits until Save.
	readonly rows = signal<Shift[]>([
		{ id: 's1', person: 'Kofi', day: 'Monday', hours: 8, note: '' },
		{ id: 's2', person: 'Ines', day: 'Tuesday', hours: 6.5, note: 'Late start' },
		{ id: 's3', person: 'Tomas', day: 'Friday', hours: 4, note: '' },
	])
	readonly changes = signal<ReadonlyMap<string, CellEdit<Shift>>>(new Map())
	readonly draftRows = computed(() => applyEdits(this.rows(), [...this.changes().values()]))
	readonly editing = signal(false)
	readonly last = signal('Nothing saved yet.')
	// A new function for new changes, so the table reads the attributes of its cells again.
	readonly cellAttrs = computed(() => {
		const changes = this.changes()
		return (context: CellAttrsContext<Shift>) =>
			context.kind === 'cell' && changes.has(cellKey(context.node.id, context.column.id))
				? { 'data-changed': '' }
				: undefined
	})

	edit(change: TableCellEdit<Shift>) {
		const next = new Map(this.changes())
		for (const edit of change.value) {
			const key = cellKey(edit.rowId, edit.columnId)
			const original = this.rows().find((row) => row.id === edit.rowId)
			if (original && Object.is(cellValue(original, edit.column), edit.value)) next.delete(key)
			else next.set(key, edit)
		}
		this.changes.set(next)
	}

	save() {
		const count = this.changes().size
		this.rows.set(this.draftRows())
		this.last.set(`Saved ${count} ${count === 1 ? 'cell' : 'cells'}.`)
		this.cancel()
	}

	cancel() {
		this.changes.set(new Map())
		this.editing.set(false)
	}
}
