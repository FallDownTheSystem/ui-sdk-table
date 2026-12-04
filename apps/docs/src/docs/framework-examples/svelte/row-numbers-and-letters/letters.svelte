<script lang="ts">
	import { rowNumberColumn, type ColumnDef, type TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'

	type City = { id: string; city: string; country: string; people: number }

	const cities: City[] = [
		{ id: 'c1', city: 'Porto', country: 'Portugal', people: 232000 },
		{ id: 'c2', city: 'Ghent', country: 'Belgium', people: 265000 },
		{ id: 'c3', city: 'Tartu', country: 'Estonia', people: 97000 },
	]

	const columns: ColumnDef<City>[] = [
		// A column of row numbers: it stays first, and no range, copy or export holds it.
		rowNumberColumn<City>(),
		{ id: 'city', header: 'City' },
		{ id: 'country', header: 'Country' },
		{ id: 'people', header: 'People', format: 'integer' },
	]

	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
	let said = $derived.by(() => {
		const cells = view?.cellSelection
		return cells ? `${cells.rows} by ${cells.columns} cells` : 'Nothing selected'
	})
</script>

<Table
	rows={cities}
	{columns}
	{controller}
	cellSelection
	columnLetters
	aria-label="Cities"
/>
<p role="status">{said}</p>
