# Export

Write the rows of the table to a CSV or an Excel file, with the text that the screen shows.

`controller.exportData()` collects the cells as plain data. The writers are in the entry `ui-sdk-table-core/export`, so a page without an export does not carry them: load it with `import()` where a person asks for a file.

```ts title="files.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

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

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Order>
	table.setAttribute('aria-label', 'Orders to export')
	table.rows = orders
	table.columns = columns
	table.locale = 'en-US'

	host.append(table)
	const csv = document.createElement('pre')
	csv.dataset.testid = 'csv'
	csv.hidden = true
	host.append(csv)
	async function preview() {
		const api = table.api
		if (!api) return
		const { toCsv } = await import('ui-sdk-table-core/export')
		csv.textContent = toCsv(api.exportData({ totals: true }))
		csv.hidden = false
	}
	async function download() {
		const api = table.api
		if (!api) return
		const { downloadXlsx } = await import('ui-sdk-table-core/export')
		await downloadXlsx(api.exportData(), 'orders')
	}
	host.prepend(
		button('Show the CSV', () => {
			void preview()
		}),
		button('Download Excel', () => {
			void download()
		}),
	)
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

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [More tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=more).
