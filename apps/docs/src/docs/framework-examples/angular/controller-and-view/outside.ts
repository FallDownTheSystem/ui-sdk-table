import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Flight = { id: string; flight: string; to: string; gate: string; delay: number }

const flights: Flight[] = [
	{ id: 'f1', flight: 'SK 411', to: 'Oslo', gate: 'A4', delay: 0 },
	{ id: 'f2', flight: 'LH 870', to: 'Frankfurt', gate: 'B12', delay: 25 },
	{ id: 'f3', flight: 'AY 132', to: 'Helsinki', gate: 'A9', delay: 5 },
	{ id: 'f4', flight: 'BA 795', to: 'London', gate: 'C2', delay: 40 },
	{ id: 'f5', flight: 'KL 1170', to: 'Amsterdam', gate: 'B3', delay: 0 },
]

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight', sortable: true },
	{ id: 'to', header: 'To', sortable: true },
	{ id: 'gate', header: 'Gate' },
	{ id: 'delay', header: 'Delay, min', sortable: true, format: 'integer' },
]

@Component({
	selector: 'app-controller-and-view-outside',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<div>
			<button uiButton (click)="controller.sortBy('delay', 'desc')">Most delayed first</button>
			<button uiButton (click)="controller.setColumnFilter('delay', { min: 1 })">
				Only delayed
			</button>
			<button uiButton (click)="controller.clearFilters()">Every flight</button>
		</div>
		<p role="status">
			{{ view()?.dataRowCount ?? 0 }} of {{ flights.length }} flights@if (
				view()?.sort?.[0];
				as rule
			) {, sorted by {{ rule.id }}
			}
		</p>
		<table
			uiReferenceTable
			aria-label="Departures"
			[rows]="flights"
			[columns]="columns"
			[controller]="controller"
		></table>
	`,
})
export default class DeparturesTable {
	readonly flights = flights
	readonly columns = columns
	// The controller is the handle to the table, the view is what the table shows now.
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
