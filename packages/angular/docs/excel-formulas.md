# An Excel file with formulas

Download a sheet as an Excel file whose cells keep their formulas, where Excel computes them the same way.

Use it for a sheet with formulas that a person goes on with in a spreadsheet. Without it, the file holds the results only.

```angular-ts title="file.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, rowNumberColumn, type CellFormulas, type ColumnDef } from '@ui-sdk-table/core'
import { createFormulaEngine, excelFormulas } from '@ui-sdk-table/core/formulas'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Month = { id: string; month: string; income: number; costs: number; profit?: unknown }

@Component({
	selector: 'app-excel-formulas-file',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<button uiButton (click)="download()">Download Excel</button>
		<table
			uiReferenceTable
			aria-label="Profit by month"
			locale="en-US"
			sheet
			columnLetters
			[rows]="rows()"
			[columns]="columns"
			[controller]="controller"
			[formulas]="engine"
			[(cellFormulas)]="formulas"
			(cellEdit)="edit($event)"
		></table>
	`,
})
export default class ProfitSheet {
	readonly rows = signal<Month[]>([
		{ id: 'm1', month: 'January', income: 8200, costs: 5100, profit: 3100 },
		{ id: 'm2', month: 'February', income: 7600, costs: 5400, profit: 2200 },
		{ id: 'm3', month: 'March', income: 9100, costs: 5050, profit: 4050 },
	])

	readonly columns: ColumnDef<Month>[] = [
		rowNumberColumn<Month>(),
		{ id: 'month', header: 'Month', editable: false },
		{ id: 'income', header: 'Income', format: 'integer' },
		{ id: 'costs', header: 'Costs', format: 'integer' },
		{ id: 'profit', header: 'Profit', format: 'integer' },
	]

	readonly formulas = signal<CellFormulas>({
		cells: {
			m1: { profit: '=[income]-[costs]' },
			m2: { profit: '=[income]-[costs]' },
			m3: { profit: '=[income]-[costs]' },
		},
	})

	readonly engine = createFormulaEngine()
	readonly controller = createTableController()

	edit(change: TableCellEdit<Month>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}

	async download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		// `excelFormulas()` writes a formula into the file where it means the same in Excel.
		await downloadXlsx(this.controller.exportData(), 'profit', { formula: excelFormulas() })
	}
}
```

Press Download Excel. In profit.xlsx, each cell under Profit holds the formula of its row, such as B2-C2, with its result beside it.

## Turn it on

Load the writer when the person asks for the file, and pass it `excelFormulas()`:

```ts
await downloadXlsx(controller.exportData(), 'profit', { formula: excelFormulas() })
```

- `excelFormulas()` of the formulas entry is the `formula` option of `toXlsx` and `downloadXlsx`.
- A cell with a formula, of its own or of its column, gets the formula of the file (`<f>`) with its result beside it, when the formula means the same in Excel (below).
- The addresses are places in the file. A sorted or filtered export keeps the formulas that read their own row.
- An error of a formula is an error cell of the file. `#CYCLE!` stays a text.
- A CSV holds the results.
- `ExportCell.formula`, `ExportRow.id` and `ExportData.document` carry the formulas to a writer of your own.

## Dates of the `period` format

With or without the option, a column with the format `period` whose unit is `day`, `month` or `year` is a date cell with a pattern when a spreadsheet shows the pattern as the screen does: `Nov 21, 2026`, `November 2026` and `2026` in `en-US`. Else it is its text. A week, a quarter, an hour and a day of the week are texts.

## When a formula goes into the file

A cell gets the formula of the file only when the whole formula means the same in Excel:

- every cell that it reads is in the file and holds there the value that it holds in the table: no day, no cell written as its text;
- a range is one column whose rows are in the file in the order of the document and next to each other;
- each function is in `EXCEL_FUNCTIONS`.

A function that came after Excel 2007 (`CONCAT`, `IFS`, `SWITCH`, `IFNA`, `TEXTJOIN`) is written with the prefix `_xlfn.` that the file format asks for. `SUMIF`, `AVERAGEIF`, the lookups, `VALUE`, `TEXT`, `TODAY`, `NOW`, `EOMONTH` and the date functions go as their result: Excel stretches a smaller range of `SUMIF`, searches sorted data in halves, reads its own locale in `VALUE` and `TEXT`, computes `TODAY` and `NOW` again when it opens the file, and has no day text.

Else the cell holds its result, as without the option. A file without the option holds the same bytes as the file of a table without formulas.

See the [Formula tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=formula) and the page [Export](./export.md).

## Names

- `@ui-sdk-table/core/formulas` exports `excelFormulas` and `EXCEL_FUNCTIONS`.
- `@ui-sdk-table/core/export` exports `downloadXlsx`, `toXlsx` and the type `XlsxFormulas`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
