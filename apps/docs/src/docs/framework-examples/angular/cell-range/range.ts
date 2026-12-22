import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

@Component({
	selector: 'app-cell-range-range',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-range-copy-and-paste-range) {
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
		<div class="angular-range-copy-and-paste-range">
			<table
				uiReferenceTable
				aria-label="Hours of the week"
				cellSelection
				editable
				[rows]="rows()"
				[columns]="columns"
				[controller]="controller"
				(cellEdit)="edit($event)"
			></table>
			<p data-testid="summary">{{ summary() }}</p>
		</div>
	`,
})
export default class HoursTable {
	readonly columns = columns
	readonly rows = signal<Week[]>([
		{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
		{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
		{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
	])
	readonly controller = createTableController()
	readonly summary = signal('Select two cells or more.')

	constructor() {
		// The table counts on request: wait until the selection rests, then ask.
		let timer: ReturnType<typeof setTimeout> | undefined
		const stop = this.controller.subscribe(() => {
			clearTimeout(timer)
			timer = setTimeout(() => this.#read(), 100)
		})
		inject(DestroyRef).onDestroy(() => {
			clearTimeout(timer)
			stop()
		})
	}

	#read() {
		const summary = this.controller.getSelectionSummary()
		this.summary.set(
			summary && summary.numbers > 1
				? `${summary.numbers} cells, sum ${summary.texts.sum}, average ${summary.texts.mean}`
				: 'Select two cells or more.',
		)
	}

	edit(change: TableCellEdit<Week>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}
}
