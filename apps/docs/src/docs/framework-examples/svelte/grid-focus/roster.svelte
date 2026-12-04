<script lang="ts">
	import type { CellRef, ColumnDef } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'

	type Week = { id: string; name: string; mon: string; tue: string; wed: string; thu: string; fri: string }

	const columns: ColumnDef<Week>[] = [
		{ id: 'name', header: 'Name' },
		{ id: 'mon', header: 'Mon' },
		{ id: 'tue', header: 'Tue' },
		{ id: 'wed', header: 'Wed' },
		{ id: 'thu', header: 'Thu' },
		{ id: 'fri', header: 'Fri' },
	]

	const roster: Week[] = [
		{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Off', thu: 'Late', fri: 'Late' },
		{ id: 'ben', name: 'Ben', mon: 'Late', tue: 'Off', wed: 'Early', thu: 'Early', fri: 'Night' },
		{ id: 'cleo', name: 'Cleo', mon: 'Night', tue: 'Night', wed: 'Late', thu: 'Off', fri: 'Early' },
		{ id: 'dev', name: 'Dev', mon: 'Off', tue: 'Late', wed: 'Night', thu: 'Night', fri: 'Off' },
	]

	const controller = createTableController()
	let active = $state.raw<CellRef | null>(null)
	onMount(() => {
		const read = () => {
			active = controller.getView()?.activeCell ?? null
		}
		read()
		return controller.subscribe(read)
	})

	// The view names the active cell by id, so the line reads it from the data.
	let where = $derived.by(() => {
		if (!active) return 'No shift is active.'
		const cell = active
		const person = roster.find((row) => row.id === cell.rowId)
		const day = columns.find((column) => column.id === cell.columnId)
		return `${person?.name}, ${day?.header}`
	})
</script>

<Table rows={roster} {columns} {controller} aria-label="Shift roster" />
<p data-testid="active">Active: {where}</p>
