<script lang="ts">
	import { applyEdits, type CellEdit, type ColumnDef } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

	type Lesson = { id: string; week: number | null; day: string; room: string }

	const columns: ColumnDef<Lesson>[] = [
		{ id: 'week', header: 'Week', format: 'integer' },
		{ id: 'day', header: 'Day' },
		{ id: 'room', header: 'Room' },
	]

	let rows = $state.raw<Lesson[]>([
		{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
		{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
		{ id: 'l3', week: null, day: '', room: '' },
		{ id: 'l4', week: null, day: '', room: '' },
		{ id: 'l5', week: null, day: '', room: '' },
	])

	const controller = createTableController()

	// The first two rows are the source: numbers and days with one step go on as a series.
	function fillDown() {
		controller.selectCells({ rowId: 'l1', columnId: 'week' }, { rowId: 'l5', columnId: 'room' })
		void controller.fillCells('down', 2)
	}
</script>

<div>
	<Button onclick={fillDown}>Fill down from two rows</Button>
</div>
<Table
	{rows}
	{columns}
	{controller}
	sheet
	aria-label="Lessons of a course"
	onCellEdit={(edits: readonly CellEdit<Lesson>[]) => (rows = applyEdits(rows, edits))}
/>
