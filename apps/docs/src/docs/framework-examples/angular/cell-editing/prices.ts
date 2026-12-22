import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { applyEdits, type ColumnDef, type StandardSchemaV1 } from '@ui-sdk-table/core'
import type { TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Product = { id: string; name: string; price: number; stock: number }

// Any Standard Schema works: Zod, Valibot, ArkType. This one is written by hand.
function check(test: (value: unknown) => string | undefined): StandardSchemaV1 {
	return {
		'~standard': {
			version: 1,
			vendor: 'example',
			validate: (value) => {
				const message = test(value)
				return message === undefined ? { value } : { issues: [{ message }] }
			},
		},
	}
}

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'decimal',
		numberKeyboard: true,
		schema: check((value) =>
			typeof value === 'number' && value >= 0 ? undefined : 'A price is a number, zero or more.',
		),
	},
	{
		id: 'stock',
		header: 'In stock',
		format: 'integer',
		numberKeyboard: true,
		schema: check((value) =>
			Number.isInteger(value) && Number(value) >= 0 ? undefined : 'Stock is a whole number.',
		),
	},
]

@Component({
	selector: 'app-cell-editing-prices',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Prices"
			editable
			[rows]="rows()"
			[columns]="columns"
			(cellEdit)="edit($event)"
		></table>
		<p role="status">{{ last() }}</p>
	`,
})
export default class PricesTable {
	readonly columns = columns
	// The rows are yours. The table reports an edit and never writes a row.
	readonly rows = signal<Product[]>([
		{ id: 'p1', name: 'Green tea', price: 6.5, stock: 40 },
		{ id: 'p2', name: 'Dark coffee', price: 9.9, stock: 12 },
		{ id: 'p3', name: 'Oat cookies', price: 3.2, stock: 75 },
	])
	readonly last = signal('Nothing edited yet.')

	edit(change: TableCellEdit<Product>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
		const [edit] = change.value
		if (edit)
			this.last.set(
				`${edit.row.name}: ${edit.column.header} ${String(edit.previous)} to ${String(edit.value)}, by ${change.reason}`,
			)
	}
}
