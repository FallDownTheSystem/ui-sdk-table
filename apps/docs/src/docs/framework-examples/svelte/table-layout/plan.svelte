<script lang="ts">
	import { Part, usePart, usePrimitive } from '@ui-sdk/svelte/primitive'
	import { onDestroy, setContext } from 'svelte'
	import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'
	import {
		TableBody,
		TableCell,
		TableHead,
		TableHeaderCell,
		TableHeaderRow,
		TableRow,
	} from '@ui-sdk-table/svelte'

	type Fruit = { id: string; name: string; price: number }

	const fruit: Fruit[] = [
		{ id: 'apples', name: 'Apples', price: 2.4 },
		{ id: 'cherries', name: 'Cherries', price: 9.5 },
		{ id: 'figs', name: 'Figs', price: 6.8 },
		{ id: 'pears', name: 'Pears', price: 3.1 },
		{ id: 'plums', name: 'Plums', price: 4.25 },
	]

	const columns: ColumnDef[] = [
		{ id: 'name', header: 'Fruit', sortable: true },
		{ id: 'price', header: 'Price per kg', format: 'decimal', sortable: true },
	]

	// The renderer owns the primitive, so it has the api that `tableLayout` reads.
	const id = $props.id()
	const handle = usePrimitive(table, () => ({ id, rows: fruit, columns }))
	setContext(table, handle)
	const root = usePart(handle, 'root')
	const api = handle.api

	// A new array only when the rows or the columns changed: a sort, not a focus move.
	const snapshot = structureSnapshot(handle.instance)
	let structure = $state.raw(snapshot())
	onDestroy(
		handle.instance.subscribe(() => {
			structure = snapshot()
		}),
	)
	const layout = $derived.by(() => {
		void structure
		return tableLayout(api)
	})
</script>

{#snippet content()}
	<TableHead>
		{#each layout.head as row (row.key)}
			<TableHeaderRow value={row.value} index={row.index}>
				{#each row.cells as cell (cell.key)}
					<TableHeaderCell value={cell.value} row={cell.row} col={cell.col} header>
						<button type="button" onclick={(event) => api.toggleSort(cell.column.id, { event })}>
							{cell.column.header}
						</button>
					</TableHeaderCell>
				{/each}
			</TableHeaderRow>
		{/each}
	</TableHead>
	<TableBody>
		<!-- This table has no groups, detail rows or row window: each body row is a data row. -->
		{#each layout.body as row (row.key)}
			{#if row.kind === 'row'}
				<TableRow value={row.value} index={row.index}>
					{#each row.cells as cell (cell.key)}
						<TableCell value={cell.value} row={cell.row} col={cell.col}>
							{api.text(row.node.row, cell.column, row.flat.id)}
						</TableCell>
					{/each}
				</TableRow>
			{/if}
		{/each}
	</TableBody>
{/snippet}

{#if root.present}
	<Part tag="table" part={root} props={{ 'aria-label': 'Fruit prices', children: content }} />
{/if}
