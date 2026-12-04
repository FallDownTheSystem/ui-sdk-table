<script lang="ts">
	import {
		applyEdits,
		rowNumberColumn,
		type CellEdit,
		type CellFormulas,
		type ColumnDef,
	} from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

	import { createFormulaEngine, excelFormulas } from '@ui-sdk-table/core/formulas'

	type Month = { id: string; month: string; income: number; costs: number; profit?: unknown }

	let rows = $state.raw<Month[]>([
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

	let formulas = $state.raw<CellFormulas>({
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
</script>

<div>
	<Button onclick={download}>Download Excel</Button>
</div>
<Table
	bind:cellFormulas={formulas}
	formulas={engine}
	{rows}
	{columns}
	{controller}
	locale="en-US"
	sheet
	columnLetters
	aria-label="Profit by month"
	onCellEdit={(edits: readonly CellEdit<Month>[]) => (rows = applyEdits(rows, edits))}
/>
