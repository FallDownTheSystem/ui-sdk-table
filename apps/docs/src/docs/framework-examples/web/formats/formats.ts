import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Fund = { id: string; fund: string; fee: number; year: number }

const funds: Fund[] = [
	{ id: 'f1', fund: 'Nordic Index', fee: 0.002, year: 0.0784 },
	{ id: 'f2', fund: 'Global Bonds', fee: 0.0035, year: -0.0136 },
	{ id: 'f3', fund: 'Small Caps', fee: 0.011, year: 0.1207 },
]

const columns: ColumnDef<Fund>[] = [
	{ id: 'fund', header: 'Fund' },
	{
		id: 'fee',
		header: 'Fee',
		format: 'decimal',
		formatOptions: { minimumFractionDigits: 4, maximumFractionDigits: 4 },
	},
	{
		id: 'year',
		header: 'One year',
		format: 'percentage',
		formatOptions: { minimumFractionDigits: 1, maximumFractionDigits: 1, showUnit: true },
	},
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	const style = document.createElement('style')
	style.textContent = `[aria-label='Funds'] [data-bold] { font-weight: bold } [aria-label='Funds'] [data-fill='accent'] { background: light-dark(#dbeafe, #223758); color: light-dark(#172554, #bfdbfe) } [aria-label='Funds'] [data-color='alert'] { color: light-dark(#b91c1c, #ec7a72) }`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Fund>
	table.setAttribute('aria-label', 'Funds')
	table.rows = funds
	table.columns = columns
	table.cellSelection = true
	table.formatColors = ['accent', 'alert']
	table.cellFormats = { cells: { f2: { year: { color: 'alert' } } } }
	table.addEventListener('cellformatschange', ({ detail }) => {
		table.cellFormats = detail.value
	})
	const bold = button('Bold', () => table.api?.toggleCellFormat('bold'))
	host.append(
		bold,
		button('Percent', () => table.api?.formatCells({ format: 'percentage', decimals: 1 })),
		button('Mark', () => table.api?.formatCells({ fill: 'accent' })),
		button('Clear', () => table.api?.clearCellFormats()),
	)

	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		const at = view.activeCell
		bold.setAttribute(
			'aria-pressed',
			String(!!at && table.api?.getCellFormat(at.rowId, at.columnId).bold === true),
		)
	}
	update()
	return api.subscribe(update)
}
