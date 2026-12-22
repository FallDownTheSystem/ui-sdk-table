import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { type CellRef, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Week = {
	id: string
	name: string
	mon: string
	tue: string
	wed: string
	thu: string
	fri: string
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
	{ id: 'thu', header: 'Thu' },
	{ id: 'fri', header: 'Fri' },
]

const roster: Week[] = [
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Off', thu: 'Late', fri: 'Late' },
	{ id: 'ben', name: 'Ben', mon: 'Late', tue: 'Off', wed: 'Early', thu: 'Early', fri: 'Night' },
	{ id: 'cleo', name: 'Cleo', mon: 'Night', tue: 'Night', wed: 'Late', thu: 'Off', fri: 'Early' },
	{ id: 'dev', name: 'Dev', mon: 'Off', tue: 'Late', wed: 'Night', thu: 'Night', fri: 'Off' },
]

// The view names the active cell by id, so the line reads it from the data.
function describe(cell: CellRef | null | undefined) {
	if (!cell) return 'No shift is active.'
	const person = roster.find((row) => row.id === cell.rowId)
	const day = columns.find((column) => column.id === cell.columnId)
	return `${person?.name}, ${day?.header}`
}

@Component({
	selector: 'app-grid-focus-roster',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Shift roster"
			[rows]="roster"
			[columns]="columns"
			[controller]="controller"
		></table>
		<p data-testid="active">Active: {{ said() }}</p>
	`,
})
export default class RosterTable {
	readonly roster = roster
	readonly columns = columns
	readonly controller = createTableController()
	readonly active = signal<CellRef | null>(null)
	readonly said = computed(() => describe(this.active()))

	constructor() {
		const read = () => this.active.set(this.controller.getView()?.activeCell ?? null)
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
