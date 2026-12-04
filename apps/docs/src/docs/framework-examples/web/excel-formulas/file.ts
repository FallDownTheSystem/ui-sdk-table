import { type ColumnDef, applyEdits, rowNumberColumn, type CellFormulas } from '@ui-sdk-table/core'
import { createFormulaEngine, excelFormulas } from '@ui-sdk-table/core/formulas'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Month = { id: string; month: string; income: number; costs: number; profit?: unknown }

const rows: Month[] = [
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

const formulas: CellFormulas = {
	cells: {
		m1: { profit: '=[income]-[costs]' },
		m2: { profit: '=[income]-[costs]' },
		m3: { profit: '=[income]-[costs]' },
	},
}

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Month>
	table.setAttribute('aria-label', 'Profit by month')
	table.rows = rows
	table.columns = columns
	table.sheet = true
	table.columnLetters = true
	table.locale = 'en-US'
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
	})
	table.formulas = createFormulaEngine()
	table.cellFormulas = formulas
	table.addEventListener('cellformulaschange', ({ detail }) => {
		table.cellFormulas = detail.value
	})

	host.append(table)
	async function download() {
		const api = table.api
		if (!api) return
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		await downloadXlsx(api.exportData(), 'profit', { formula: excelFormulas() })
	}
	host.prepend(
		button('Download Excel', () => {
			void download()
		}),
	)
}
