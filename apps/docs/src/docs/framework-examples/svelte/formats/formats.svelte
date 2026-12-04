<script lang="ts">
	import type { CellFormat, CellFormats, ColumnDef, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Button } from '@ui-sdk/svelte/button'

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

	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
	// Formats are plain data that the app saves with its document.
	let formats = $state.raw<CellFormats | undefined>({ cells: { f2: { year: { color: 'alert' } } } })

	// The format of the active cell gives the pressed state of the buttons.
	let active = $derived.by<CellFormat>(() => {
		const at = view?.activeCell
		void formats
		return at ? controller.getCellFormat(at.rowId, at.columnId) : {}
	})
</script>

<div>
	<Button aria-pressed={active.bold === true} onclick={() => controller.toggleCellFormat('bold')}>
		Bold
	</Button>
	<Button onclick={() => controller.formatCells({ format: 'percentage', decimals: 1 })}>Percent</Button>
	<Button onclick={() => controller.formatCells({ fill: 'accent' })}>Mark</Button>
	<Button onclick={() => controller.clearCellFormats()}>Clear</Button>
</div>
<Table
	bind:cellFormats={formats}
	rows={funds}
	{columns}
	{controller}
	formatColors={['accent', 'alert']}
	cellSelection
	aria-label="Funds"
/>
