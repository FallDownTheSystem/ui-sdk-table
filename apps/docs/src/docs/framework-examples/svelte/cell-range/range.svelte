<script lang="ts">
	import { applyEdits, type CellEdit, type ColumnDef, type RangeSummary } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'

	type Week = { id: string; name: string; mon: number; tue: number; wed: number }

	const columns: ColumnDef<Week>[] = [
		{ id: 'name', header: 'Name', editable: false },
		{ id: 'mon', header: 'Mon', format: 'decimal' },
		{ id: 'tue', header: 'Tue', format: 'decimal' },
		{ id: 'wed', header: 'Wed', format: 'decimal' },
	]

	let rows = $state.raw<Week[]>([
		{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
		{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
		{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
	])

	const controller = createTableController()
	// Counts once the selection rests, so a long drag counts one time.
	let summary = $state.raw<RangeSummary | null>(null)
	onMount(() => {
		let timer: ReturnType<typeof setTimeout>
		const count = () => {
			summary = controller.getSelectionSummary()
		}
		const read = () => {
			clearTimeout(timer)
			const cells = controller.getView()?.cellSelection
			if (cells && cells.rows * cells.columns > 1) timer = setTimeout(count, 100)
			else count()
		}
		read()
		const stop = controller.subscribe(read)
		return () => {
			clearTimeout(timer)
			stop()
		}
	})
</script>

<Table
	{rows}
	{columns}
	{controller}
	cellSelection
	editable
	aria-label="Hours of the week"
	onCellEdit={(edits: readonly CellEdit<Week>[]) => (rows = applyEdits(rows, edits))}
/>
<p data-testid="summary">
	{#if summary && summary.numbers > 1}
		{summary.numbers} cells, sum {summary.texts.sum}, average {summary.texts.mean}
	{:else}Select two cells or more.{/if}
</p>
