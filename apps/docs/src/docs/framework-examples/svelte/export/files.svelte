<script lang="ts">
	import type { ColumnDef } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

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

	const controller = createTableController()
	let csv = $state('')

	async function preview() {
		// The writers are an entry of their own: they load at the first export.
		const { toCsv } = await import('@ui-sdk-table/core/export')
		csv = toCsv(controller.exportData({ totals: true }))
	}

	async function download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		await downloadXlsx(controller.exportData(), 'orders')
	}
</script>

<div>
	<Button onclick={preview}>Show the CSV</Button>
	<Button onclick={download}>Download Excel</Button>
</div>
<Table
	rows={orders}
	{columns}
	{controller}
	locale="en-US"
	aria-label="Orders to export"
/>
{#if csv}<pre data-testid="csv">{csv}</pre>{/if}
