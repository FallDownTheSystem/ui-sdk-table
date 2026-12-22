import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Order = { id: string; customer: string; state: string; note: string }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', state: 'Paid', note: '' },
	{ id: 'o2', customer: 'Sola', state: 'Late', note: 'Ten days late. Send a reminder today.' },
	{ id: 'o3', customer: 'Arc', state: 'Open', note: 'Waits for the signed contract.' },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer' },
	{ id: 'state', header: 'State' },
]

// A paid order has nothing more to say.
const hasDetail = (order: Order) => order.state !== 'Paid'

@Component({
	selector: 'app-detail-rows-detail',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="Orders with notes"
			[rows]="orders"
			[columns]="columns"
			[hasDetail]="hasDetail"
			[(expanded)]="open"
		>
			<ng-template uiTableSlot="col-customer" let-cell>
				@if (cell.expandable) {
					<button
						type="button"
						[attr.aria-expanded]="cell.expanded"
						[attr.aria-label]="'Note of ' + cell.text"
						(click)="cell.toggleExpanded()"
					>
						{{ cell.expanded ? '▾' : '▸' }}
					</button>
				}
				{{ cell.text }}
			</ng-template>
			<ng-template uiTableSlot="detail" [uiTableSlotRows]="orders" let-detail>{{
				detail.row.note
			}}</ng-template>
		</table>
	`,
})
export default class OrdersWithNotes {
	readonly orders = orders
	readonly columns = columns
	readonly hasDetail = hasDetail
	readonly open = signal<readonly string[]>([])
}
