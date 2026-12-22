import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Order = { id: string; customer: string; city: string; total: number }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', city: 'Oslo', total: 1240 },
	{ id: 'o2', customer: 'Sola', city: 'Seville', total: 860.5 },
	{ id: 'o3', customer: 'Arc', city: 'Lyon', total: 2310 },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer', sortable: true },
	{ id: 'city', header: 'City' },
	{ id: 'total', header: 'Total', format: 'decimal', aggregate: 'sum' },
	// The id is for the screen only.
	{ id: 'id', header: 'Id', exportable: false },
]

@Component({
	selector: 'app-export-files',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<div>
			<button uiButton (click)="preview()">Show the CSV</button>
			<button uiButton (click)="download()">Download Excel</button>
		</div>
		<table
			uiReferenceTable
			aria-label="Orders to export"
			locale="en-US"
			[rows]="orders"
			[columns]="columns"
			[controller]="controller"
		></table>
		@if (csv()) {
			<pre data-testid="csv">{{ csv() }}</pre>
		}
	`,
})
export default class OrdersToExport {
	readonly orders = orders
	readonly columns = columns
	readonly controller = createTableController()
	readonly csv = signal('')

	async preview() {
		// The writers are an entry of their own: they load at the first export.
		const { toCsv } = await import('@ui-sdk-table/core/export')
		this.csv.set(toCsv(this.controller.exportData({ totals: true })))
	}

	async download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		await downloadXlsx(this.controller.exportData(), 'orders')
	}
}
