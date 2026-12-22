import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { callerAttrs, type ColumnDef } from '@ui-sdk-table/core'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import { Table } from '@ui-sdk-table/angular/reference'

type Item = { id: string; name: string; stock: number }

const items: Item[] = [
	{ id: 'i1', name: 'Desk lamp', stock: 14 },
	{ id: 'i2', name: 'Office chair', stock: 2 },
	{ id: 'i3', name: 'Monitor arm', stock: 9 },
	{ id: 'i4', name: 'Footrest', stock: 1 },
	{ id: 'i5', name: 'Cable tray', stock: 23 },
]

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'stock', header: 'In stock', format: 'integer' },
]

// A cell with little stock asks for a class and a label, and tries to look selected.
const lowStock = {
	class: 'low',
	'aria-label': 'Low stock',
	'aria-selected': 'true',
	'data-selected': '',
}
const cellAttrs = (context: CellAttrsContext<Item>) =>
	context.kind === 'cell' && context.column.id === 'stock' && Number(context.value) < 5
		? lowStock
		: undefined

// The table passes every answer through `callerAttrs`: these are the names that reach the cell.
const kept = Object.keys(callerAttrs(lowStock) ?? {})

@Component({
	selector: 'app-owned-attributes-stock',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-owned-attributes-stock) {
			td.low {
				color: light-dark(darkred, #f08a8a);
				font-weight: 600;
			}
			[data-selected] {
				outline: 2px solid royalblue;
			}
		}
	`,
	template: `
		<div class="angular-owned-attributes-stock">
			<table
				uiReferenceTable
				aria-label="Stock of the store"
				[rows]="items"
				[columns]="columns"
				[cellAttrs]="cellAttrs"
			></table>
			<p data-testid="kept">Kept: {{ kept }}</p>
		</div>
	`,
})
export default class StockTable {
	readonly items = items
	readonly columns = columns
	readonly cellAttrs = cellAttrs
	readonly kept = kept.join(', ')
}
