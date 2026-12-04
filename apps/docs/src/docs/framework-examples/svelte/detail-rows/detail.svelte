<script lang="ts">
	import type { CellSlotProps, DetailSlotProps } from '@ui-sdk-table/core/reference'
	import type { ColumnDef } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'

	type Order = { id: string; customer: string; state: string; note: string }

	const orders: Order[] = [
		{ id: 'o1', customer: 'Northway', state: 'Paid', note: '' },
		{ id: 'o2', customer: 'Sola', state: 'Late', note: 'Ten days late. Send a reminder today.' },
		{ id: 'o3', customer: 'Arc', state: 'Open', note: 'Waits for the signed contract.' },
	]

	const columns: ColumnDef<Order>[] = [
		{ id: 'customer', header: 'Customer' },
		{ id: 'state', header: 'State' },
	]

	// A paid order has nothing more to say. Pass the same function at each render.
	const hasDetail = (order: Order) => order.state !== 'Paid'
	let open = $state.raw<readonly string[]>([])
</script>

{#snippet cell({ text, expandable, expanded, toggleExpanded }: CellSlotProps<Order>)}
	{#if expandable}
		<button type="button" aria-expanded={expanded} aria-label={`Note of ${text}`} onclick={toggleExpanded}>{expanded ? '▾' : '▸'}</button>
	{/if}
	{text}
{/snippet}
{#snippet detail({ row }: DetailSlotProps<Order>)}{row.note}{/snippet}
<Table
	bind:expanded={open}
	rows={orders}
	{columns}
	{hasDetail}
	aria-label="Orders with notes"
	snippets={{ 'col-customer': cell, detail }}
/>
