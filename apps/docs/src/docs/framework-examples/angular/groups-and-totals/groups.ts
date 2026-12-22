import { ChangeDetectionStrategy, Component } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Sale = { id: string; region: string; rep: string; deals: number; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', deals: 4, amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', deals: 2, amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', deals: 6, amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', deals: 3, amount: 9100 },
	{ id: 's5', region: 'South', rep: 'Nina Sato', deals: 1, amount: 2200 },
]

const columns: ColumnDef<Sale>[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep', sortable: true },
	{ id: 'deals', header: 'Deals', format: 'integer', aggregate: 'sum' },
	{
		id: 'amount',
		header: 'Amount',
		format: 'currency',
		formatOptions: { currency: 'EUR', showUnit: true },
		aggregate: 'sum',
	},
]

@Component({
	selector: 'app-groups-and-totals-groups',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="Sales by region"
			locale="en-US"
			[rows]="sales"
			[columns]="columns"
			[groupBy]="groupBy"
			[defaultExpanded]="expanded"
			[defaultColumnVisibility]="visibility"
		>
			<ng-template uiTableSlot="group" let-row>
				<button type="button" [attr.aria-expanded]="row.expanded" (click)="row.toggleExpanded()">
					{{ row.expanded ? '▾' : '▸' }} {{ row.text }}
				</button>
				({{ row.group.leaves.length }} reps)
			</ng-template>
			<ng-template uiTableSlot="foot-rep">All regions</ng-template>
		</table>
	`,
})
export default class SalesByRegion {
	readonly sales = sales
	readonly columns = columns
	readonly groupBy = ['region']
	readonly expanded = ['group/region=North']
	readonly visibility = { region: false }
}
