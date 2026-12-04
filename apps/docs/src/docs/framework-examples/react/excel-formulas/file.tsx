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
