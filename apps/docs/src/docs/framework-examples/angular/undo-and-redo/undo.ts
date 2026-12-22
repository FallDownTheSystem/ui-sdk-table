import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

@Component({
	selector: 'app-undo-and-redo-undo',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<div>
			<button uiButton (click)="addSeat()">Add a seat</button>
			<button uiButton [disabled]="!view()?.canUndo" (click)="controller.undo()">Undo</button>
			<button uiButton [disabled]="!view()?.canRedo" (click)="controller.redo()">Redo</button>
		</div>
		<table
			uiReferenceTable
			aria-label="Meeting rooms"
			editable
			history
			[rows]="rows()"
			[columns]="columns"
			[controller]="controller"
			(cellEdit)="edit($event)"
		></table>
		<p role="status">{{ steps() }}. Last report: {{ last() }}</p>
	`,
})
export default class RoomsTable {
	readonly columns = columns
	readonly rows = signal<Room[]>([
		{ id: 'r1', room: 'Oak', seats: 8 },
		{ id: 'r2', room: 'Pine', seats: 12 },
		{ id: 'r3', room: 'Birch', seats: 4 },
	])
	readonly last = signal('Nothing yet.')
	readonly controller = createTableController()
	// The steps are no state of the view, so they are read again when the view changes.
	readonly steps = computed(() => {
		if (!this.view()) return ''
		const { entries, position } = this.controller.getHistory()
		return `Step ${position} of ${entries.length}`
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}

	// An undo comes as an edit with the reason `undo`: `applyEdits` needs no other code for it.
	edit(change: TableCellEdit<Room>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
		const cells = change.value.map((edit) => `${edit.row.room} ${String(edit.value)}`)
		this.last.set(`${change.reason}: ${cells.join(', ')}`)
	}

	addSeat() {
		for (const row of this.rows()) void this.controller.editCell(row.id, 'seats', row.seats + 1)
	}
}
