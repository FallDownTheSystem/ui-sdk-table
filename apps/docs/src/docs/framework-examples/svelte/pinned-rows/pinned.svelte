<script lang="ts">
	import type { CellSlotProps } from '@ui-sdk-table/core/reference'
	import type { ColumnDef, RowPinning } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'

	type Product = { id: string; name: string; stock: number }

	const products: Product[] = [
		{ id: 'p1', name: 'Oat milk', stock: 42 },
		{ id: 'p2', name: 'Rye bread', stock: 8 },
		{ id: 'p3', name: 'Green tea', stock: 120 },
		{ id: 'p4', name: 'Dark coffee', stock: 3 },
		{ id: 'p5', name: 'Honey', stock: 27 },
		{ id: 'p6', name: 'Rice', stock: 64 },
		{ id: 'p7', name: 'Lentils', stock: 15 },
		{ id: 'p8', name: 'Olive oil', stock: 22 },
		{ id: 'p9', name: 'Sea salt', stock: 90 },
		{ id: 'p10', name: 'Oats', stock: 37 },
	]

	const columns: ColumnDef<Product>[] = [
		{ id: 'name', header: 'Product', sortable: true },
		{ id: 'stock', header: 'In stock', sortable: true, format: 'integer' },
	]

	const controller = createTableController()
	let pinning = $state.raw<RowPinning>({ top: ['p4'] })
</script>

{#snippet cell({ row, text, pinned }: CellSlotProps<Product>)}
	<button type="button" aria-pressed={!!pinned} aria-label={`Pin ${text} to the top`} onclick={() => controller.pinRow(row.id, pinned ? null : 'top')}>{pinned ? '★' : '☆'}</button>
	{text}
{/snippet}
<div class="frame">
	<Table
		bind:rowPinning={pinning}
		rows={products}
		{columns}
		{controller}
		stickyHeader
		aria-label="Products, the pinned ones on top"
		snippets={{ 'col-name': cell }}
	/>
</div>

<style>
	.frame {
		max-block-size: 230px;
		overflow: auto;
		border: 1px solid light-dark(#e4e4e7, #3a3937);
	}

	/* What sticks needs a background of its own, so the rows that scroll under it do not show through. */
	.frame :global(tr[data-sticky] > *) {
		position: sticky;
		inset-block-start: var(--table-sticky-offset, 0);
		background: Canvas;
	}
</style>
