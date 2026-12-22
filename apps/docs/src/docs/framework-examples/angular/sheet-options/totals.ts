import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type AggregateName, type ColumnAggregates, type ColumnDef } from '@ui-sdk-table/core'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Trip = { id: string; city: string; nights: number; cost: number }

const trips: Trip[] = [
	{ id: 't1', city: 'Lisbon', nights: 3, cost: 420 },
	{ id: 't2', city: 'Vienna', nights: 2, cost: 380 },
	{ id: 't3', city: 'Krakow', nights: 4, cost: 310 },
]

const columns: ColumnDef<Trip>[] = [
	{ id: 'city', header: 'City' },
	{ id: 'nights', header: 'Nights', format: 'integer', aggregate: 'sum' },
	{ id: 'cost', header: 'Cost', format: 'integer', aggregate: 'sum' },
]

@Component({
	selector: 'app-sheet-options-totals',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="Trips of the year"
			[rows]="trips"
			[columns]="columns"
			[(columnAggregates)]="aggregates"
		>
			<ng-template uiTableSlot="foot" let-total>
				@if (total.aggregate) {
					{{ total.text }}
					@for (name of choices; track name) {
						<button
							uiButton
							[attr.aria-label]="name + ' of ' + total.column.header"
							[attr.aria-pressed]="total.aggregate === name"
							(click)="total.setAggregate(name)"
						>
							{{ name }}
						</button>
					}
				}
			</ng-template>
		</table>
	`,
})
export default class TripsTable {
	readonly trips = trips
	readonly columns = columns
	// The app holds the function of each total. A column without an entry keeps its `aggregate`.
	readonly aggregates = signal<ColumnAggregates>({})
	readonly choices: AggregateName[] = ['sum', 'mean', 'max']
}
