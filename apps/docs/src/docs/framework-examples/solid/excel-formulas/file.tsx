import { Button } from '@ui-sdk/solid/button'
import { createSignal } from 'solid-js'
import { applyEdits, rowNumberColumn, type CellFormulas, type ColumnDef } from '@ui-sdk-table/core'
import { createFormulaEngine, excelFormulas } from '@ui-sdk-table/core/formulas'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type Month = { id: string; month: string; income: number; costs: number; profit?: unknown }

export default function ExcelFormulasFile() {
	const [rows, setRows] = createSignal<Month[]>([
		{ id: 'm1', month: 'January', income: 8200, costs: 5100, profit: 3100 },
		{ id: 'm2', month: 'February', income: 7600, costs: 5400, profit: 2200 },
		{ id: 'm3', month: 'March', income: 9100, costs: 5050, profit: 4050 },
	])

	const columns: ColumnDef<Month>[] = [
		rowNumberColumn<Month>(),
		{ id: 'month', header: 'Month', editable: false },
		{ id: 'income', header: 'Income', format: 'integer' },
		{ id: 'costs', header: 'Costs', format: 'integer' },
		{ id: 'profit', header: 'Profit', format: 'integer' },
	]

	const [formulas, setFormulas] = createSignal<CellFormulas>({
		cells: {
			m1: { profit: '=[income]-[costs]' },
			m2: { profit: '=[income]-[costs]' },
			m3: { profit: '=[income]-[costs]' },
		},
	})

	const engine = createFormulaEngine()
	const controller = createTableController()

	async function download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		// `excelFormulas()` writes a formula into the file where it means the same in Excel.
		await downloadXlsx(controller.exportData(), 'profit', { formula: excelFormulas() })
	}

	return (
		<>
			<Button onClick={download}>Download Excel</Button>
			<Table
				cellFormulas={formulas()}
				onCellFormulasChange={(next) => setFormulas(next)}
				formulas={engine}
				rows={rows()}
				columns={columns}
				controller={controller}
				locale="en-US"
				sheet
				columnLetters
				aria-label="Profit by month"
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</>
	)
}
