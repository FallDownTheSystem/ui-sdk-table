<script lang="ts">
	import { applyEdits, type CellEdit, type ColumnDef, type TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Button } from '@ui-sdk/svelte/button'

	type Item = { id: string; name: string; price: number; stock: number }

	const columns: ColumnDef<Item>[] = [
		{ id: 'name', header: 'Item' },
		{ id: 'price', header: 'Price', format: 'decimal' },
		{ id: 'stock', header: 'Stock', format: 'integer' },
	]

	let rows = $state.raw<Item[]>([
		{ id: 'i1', name: 'Notebook', price: 4.5, stock: 120 },
		{ id: 'i2', name: 'Pencil', price: 0.8, stock: 640 },
		{ id: 'i3', name: 'Eraser', price: 1.2, stock: 310 },
		{ id: 'i4', name: 'Ruler', price: 2.3, stock: 95 },
	])

	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
</script>

<div>
	<Button disabled={!view?.canUndo} onclick={() => controller.undo()}>Undo</Button>
	<Button disabled={!view?.canRedo} onclick={() => controller.redo()}>Redo</Button>
</div>
<Table
	{rows}
	{columns}
	{controller}
	sheet
	aria-label="Stock of the shop"
	onCellEdit={(edits: readonly CellEdit<Item>[]) => (rows = applyEdits(rows, edits))}
/>
