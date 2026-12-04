<script lang="ts">
	import { Part, usePart, usePrimitive } from '@ui-sdk/svelte/primitive'
	import { onDestroy, setContext } from 'svelte'
	import {
		cellProps,
		structureSnapshot,
		table,
		tableLayout,
		type ColumnDef,
		type DataLayoutRow,
	} from '@ui-sdk-table/core'
	import {
		TableBody,
		TableCell,
		TableHead,
		TableHeaderCell,
		TableHeaderRow,
		TableRow,
	} from '@ui-sdk-table/svelte'

	type Pick = { id: string; item: string; qty: number }

	const picks: Pick[] = [
		{ id: 'p1', item: 'Desk lamp', qty: 2 },
		{ id: 'p2', item: 'Office chair', qty: 1 },
		{ id: 'p3', item: 'Monitor arm', qty: 4 },
		{ id: 'p4', item: 'Cable tray', qty: 6 },
		{ id: 'p5', item: 'Footrest', qty: 3 },
	]

	const columns: ColumnDef[] = [
		{ id: 'item', header: 'Item' },
		{ id: 'qty', header: 'Qty', format: 'integer' },
		{ id: 'status', header: 'Status', value: () => '' },
	]

	const id = $props.id()
	const handle = usePrimitive(table, () => ({ id, rows: picks, columns, selection: 'multiple' as const }))
	setContext(table, handle)
	const root = usePart(handle, 'root')
	const api = handle.api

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
	const rows = $derived(layout.body.filter((row): row is DataLayoutRow => row.kind === 'row'))
</script>

{#snippet content()}
	<TableHead>
		{#each layout.head as row (row.key)}
			<TableHeaderRow value={row.value} index={row.index}>
				{#each row.cells as cell (cell.key)}
					<TableHeaderCell value={cell.value} row={cell.row} col={cell.col} header>
						{cell.column.header}
					</TableHeaderCell>
				{/each}
			</TableHeaderRow>
		{/each}
	</TableHead>
	<TableBody>
		<!-- The states come from the parts, so a new selection renders the row and no other. -->
		{#each rows as row (row.key)}
			<TableRow value={row.value} index={row.index}>
				{#snippet children(rowState)}
					{#each row.cells as cell (cell.key)}
						<TableCell value={cell.value} row={cell.row} col={cell.col}>
							{#snippet children(cellState)}
								{@const props = cellProps(api, row, cell, rowState, cellState)}
								{#if cell.column.id === 'status'}
									<label>
										<input
											type="checkbox"
											checked={props.selected}
											onchange={() => props.toggleSelected()}
										/>
										{props.selected ? 'Picked' : 'Waiting'}
									</label>
								{:else}
									{props.text}
								{/if}
							{/snippet}
						</TableCell>
					{/each}
				{/snippet}
			</TableRow>
		{/each}
	</TableBody>
{/snippet}

<div class="picking">
	{#if root.present}
		<Part tag="table" part={root} props={{ 'aria-label': 'Picking list', children: content }} />
	{/if}
</div>

<style>
	.picking label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.picking :global(tr[data-selected]) {
		background: light-dark(#e8f5e9, #1a3a2a);
	}
</style>
