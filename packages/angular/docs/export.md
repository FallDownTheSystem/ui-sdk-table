# Export

Write the rows of the table to a CSV or an Excel file, with the text that the screen shows.

`controller.exportData()` collects the cells as plain data. The writers are in the entry `@ui-sdk-table/core/export`, so a page without an export does not carry them: load it with `import()` where a person asks for a file.

```angular-ts title="files.ts"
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
```

Press Show the CSV. The file holds the customer, the city and the total of each order and a row of totals, and no id. Download Excel saves the same rows as orders.xlsx.

## What goes in

`exportData(options)` takes:

- `rows`: `'filtered'` (the default, every row that passes the filters, on all pages, in the order of the screen), `'page'`, `'all'` (in the order of the data) or `'selected'`.
- `columns`: `'visible'` (the default, in their order), `'all'` (the hidden columns after them) or a list of ids.
- `children`: whether the child rows of a tree come with it, open or not. Defaults to true.
- `groups`: whether each group gets a row of its own before its rows. Defaults to false.
- `totals`: whether a last row holds the totals. Defaults to false.

A column with `exportable: false` is in no file. `exportValue(row)` of a column gives the value of a file in place of the value and its format, when a cell displays custom content.

## The text of a cell

The text of a cell in a file is the text of the screen. An Excel cell is a number or a date with a pattern only when a spreadsheet shows it as the screen does; else the cell is text.

## The writers

- `toCsv(data, options)` returns the text. Its options: `separator` (a comma), `lineEnd` (`\r\n`), `header` (true), `bom` (true, so Excel reads UTF-8), `escapeFormulas` (true: a text that a spreadsheet would read as a formula gets a `'` before it).
- `toXlsx(data, options)` returns the bytes of the file. Its options: `sheetName`, `freezeHeader` (true), `compress` (true), and `formula` for a table with formulas: see [An Excel file with formulas](./excel-formulas.md).
- `downloadCsv(data, filename, options)` and `downloadXlsx(data, filename, options)` save a file in the browser.

With `manualPage`, the table has one page of a server, so each set of rows is of that page. With `hasMore`, it is of the rows that came so far.

## Names

- **Export entry:** `toCsv`, `toXlsx`, `downloadCsv`, `downloadXlsx`, `downloadFile`, `zip`, `XLSX_TYPE`, and the type `XlsxFormulas`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [More tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=more).
