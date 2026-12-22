import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Lesson = { id: string; week: number | null; day: string; room: string }

const columns: ColumnDef<Lesson>[] = [
	{ id: 'week', header: 'Week', format: 'integer' },
	{ id: 'day', header: 'Day' },
	{ id: 'room', header: 'Room' },
]

@Component({
	selector: 'app-fill-handle-fill',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-fill-fill) {
			td[data-selected] {
				background-color: Highlight;
				color: HighlightText;
			}
			[data-slot='table-fill-handle'] {
				display: block;
				position: absolute;
				inset-block-end: 0;
				inset-inline-end: 0;
				width: 8px;
				height: 8px;
				background: Highlight;
				cursor: crosshair;
				touch-action: none;
			}
			td:has([data-slot='table-fill-handle']) {
				position: relative;
			}
		}
	`,
	template: `
		<div class="angular-fill-fill">
			<button uiButton (click)="fillDown()">Fill down from two rows</button>
			<table
				uiReferenceTable
				aria-label="Lessons of a course"
				sheet
				[rows]="rows()"
				[columns]="columns"
				[controller]="controller"
				(cellEdit)="edit($event)"
			></table>
		</div>
	`,
})
export default class LessonsSheet {
	readonly columns = columns
	readonly rows = signal<Lesson[]>([
		{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
		{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
		{ id: 'l3', week: null, day: '', room: '' },
		{ id: 'l4', week: null, day: '', room: '' },
		{ id: 'l5', week: null, day: '', room: '' },
	])
	readonly controller = createTableController()

	edit(change: TableCellEdit<Lesson>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}

	// The first two rows are the source: numbers and days with one step go on as a series.
	fillDown() {
		this.controller.selectCells(
			{ rowId: 'l1', columnId: 'week' },
			{ rowId: 'l5', columnId: 'room' },
		)
		void this.controller.fillCells('down', 2)
	}
}
