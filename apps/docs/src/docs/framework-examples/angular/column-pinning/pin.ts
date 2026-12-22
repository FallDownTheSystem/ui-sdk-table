import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef, type ColumnPinning } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Week = {
	id: string
	name: string
	team: string
	mon: number
	tue: number
	wed: number
	thu: number
	fri: number
	total: number
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', width: 110 },
	{ id: 'team', header: 'Team', width: 110 },
	{ id: 'mon', header: 'Mon', width: 80, format: 'decimal' },
	{ id: 'tue', header: 'Tue', width: 80, format: 'decimal' },
	{ id: 'wed', header: 'Wed', width: 80, format: 'decimal' },
	{ id: 'thu', header: 'Thu', width: 80, format: 'decimal' },
	{ id: 'fri', header: 'Fri', width: 80, format: 'decimal' },
	{ id: 'total', header: 'Total', width: 90, format: 'decimal' },
]

const weeks: Week[] = [
	{ id: 'w1', name: 'Ada', team: 'Design', mon: 7.5, tue: 8, wed: 6, thu: 8, fri: 5, total: 34.5 },
	{ id: 'w2', name: 'Ben', team: 'Support', mon: 8, tue: 7.5, wed: 8, thu: 8, fri: 6.5, total: 38 },
	{
		id: 'w3',
		name: 'Cleo',
		team: 'Platform',
		mon: 6,
		tue: 6,
		wed: 7.5,
		thu: 8,
		fri: 8,
		total: 35.5,
	},
	{ id: 'w4', name: 'Dev', team: 'Platform', mon: 8, tue: 8, wed: 8, thu: 4, fri: 0, total: 28 },
]

@Component({
	selector: 'app-column-pinning-pin',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-column-pinning-pin) {
			.pins {
				max-inline-size: 440px;
				overflow-x: auto;
			}
			.pins [data-slot='table'] {
				inline-size: max-content;
				table-layout: fixed;
				border-collapse: separate;
				border-spacing: 0;
			}
			.pins [data-slot='table-col'] {
				width: var(--table-column-width);
			}
			.pins [data-slot='table-cell'][data-pinned] {
				position: sticky;
				z-index: 1;
				background: Canvas;
			}
			.pins [data-pinned='start'] {
				inset-inline-start: var(--table-pin-offset);
			}
			.pins [data-pinned='end'] {
				inset-inline-end: var(--table-pin-offset);
			}
			.pins [data-pinned='start'][data-pinned-edge] {
				box-shadow: inset -2px 0 0 GrayText;
			}
			.pins [data-pinned='end'][data-pinned-edge] {
				box-shadow: inset 2px 0 0 GrayText;
			}
		}
	`,
	template: `
		<div class="angular-column-pinning-pin">
			<div>
				<button uiButton (click)="controller.pinColumn('name', pinned('name') ? null : 'start')">
					{{ pinned('name') ? 'Free' : 'Pin' }} the name
				</button>
				<button uiButton (click)="controller.pinColumn('total', pinned('total') ? null : 'end')">
					{{ pinned('total') ? 'Free' : 'Pin' }} the total
				</button>
			</div>
			<div class="pins">
				<table
					uiReferenceTable
					aria-label="Hours by day"
					[rows]="weeks"
					[columns]="columns"
					[controller]="controller"
					[(columnPinning)]="pinning"
				></table>
			</div>
		</div>
	`,
})
export default class HoursByDay {
	readonly weeks = weeks
	readonly columns = columns
	readonly controller = createTableController()
	readonly pinning = signal<ColumnPinning>({})

	pinned(id: string) {
		const { start, end } = this.pinning()
		return !!(start?.includes(id) || end?.includes(id))
	}
}
