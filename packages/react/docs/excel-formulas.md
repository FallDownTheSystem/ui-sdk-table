# An Excel file with formulas

Download a sheet as an Excel file whose cells keep their formulas, where Excel computes them the same way.

Use it for a sheet with formulas that a person goes on with in a spreadsheet. Without it, the file holds the results only.

```tsx title="file.tsx"
'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, rowNumberColumn, type CellFormulas, type ColumnDef } from '@ui-sdk-table/core'
import { createFormulaEngine, excelFormulas } from '@ui-sdk-table/core/formulas'
import { Button } from '@ui-sdk/react/button'

type Month = { id: string; month: string; income: number; costs: number; profit?: unknown }

const initialRows: Month[] = [
	{ id: 'm1', month: 'January', income: 8200, costs: 5100, profit: 3100 },
	{ id: 'm2', month: 'February', income: 7600, costs: 5400, profit: 2200 },
	{ id: 'm3', month: 'March', income: 9100, costs: 5050, profit: 4050 },
]

const columns: ColumnDef<Month>[] = [
	rowNumberColumn<Month>(),
	{ id: 'month', header: 'Month', editable: false },
	{ id: 'income', header: 'Income', format: 'integer' },
	{ id: 'costs', header: 'Costs', format: 'integer' },
	{ id: 'profit', header: 'Profit', format: 'integer' },
]

const initialFormulas: CellFormulas = {
	cells: {
		m1: { profit: '=[income]-[costs]' },
		m2: { profit: '=[income]-[costs]' },
		m3: { profit: '=[income]-[costs]' },
	},
}

export default function File() {
	const [rows, setRows] = useState<Month[]>(initialRows)
	const [formulas, setFormulas] = useState<CellFormulas>(initialFormulas)
	const [controller] = useState(createTableController)
	const [engine] = useState(createFormulaEngine)
	async function download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		await downloadXlsx(controller.exportData(), 'profit', { formula: excelFormulas() })
	}
	return (
		<>
			<div>
				<Button onClick={() => download()}>Download Excel</Button>
			</div>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Profit by month"
				controller={controller}
				locale="en-US"
				sheet
				columnLetters
				cellFormulas={formulas}
				onCellFormulasChange={setFormulas}
				formulas={engine}
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</>
	)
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

For props, callbacks and render functions, see the [React API reference](./api-react.md).
