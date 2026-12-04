<script lang="ts">
	import {
		applyEdits,
		type CellEdit,
		type ColumnDef,
		type TableEditDetails,
		type TableView,
	} from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Button } from '@ui-sdk/svelte/button'

	type Room = { id: string; room: string; seats: number }

	const columns: ColumnDef<Room>[] = [
		{ id: 'room', header: 'Room', editable: false },
		{ id: 'seats', header: 'Seats', format: 'integer' },
	]

	let rows = $state.raw<Room[]>([
		{ id: 'r1', room: 'Oak', seats: 8 },
		{ id: 'r2', room: 'Pine', seats: 12 },
		{ id: 'r3', room: 'Birch', seats: 4 },
	])
	let last = $state('Nothing yet.')

	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
	// History entries live outside the view. Read them after each view change.
	let steps = $derived.by(() => {
		if (!view) return ''
		const { entries, position } = controller.getHistory()
		return `Step ${position} of ${entries.length}`
	})

	// An undo comes as an edit with the reason `undo`: `applyEdits` needs no other code for it.
	function onCellEdit(edits: readonly CellEdit<Room>[], details: TableEditDetails) {
		rows = applyEdits(rows, edits)
		last = `${details.reason}: ${edits.map((edit) => `${edit.row.room} ${edit.value}`).join(', ')}`
	}

	function addSeat() {
		for (const row of rows) controller.editCell(row.id, 'seats', row.seats + 1)
	}
</script>

<div>
	<Button onclick={addSeat}>Add a seat</Button>
	<Button disabled={!view?.canUndo} onclick={() => controller.undo()}>Undo</Button>
	<Button disabled={!view?.canRedo} onclick={() => controller.redo()}>Redo</Button>
</div>
<Table
	{rows}
	{columns}
	{controller}
	editable
	history
	aria-label="Meeting rooms"
	{onCellEdit}
/>
<p role="status">{steps}. Last report: {last}</p>
