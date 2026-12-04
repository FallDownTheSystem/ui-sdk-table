<script lang="ts">
	import type { ColumnDef, ColumnPinning, ColumnVisibility } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

	type City = { id: string; name: string; country: string; people: number; area: number }

	const cities: City[] = [
		{ id: 'c1', name: 'Lisbon', country: 'Portugal', people: 545000, area: 100 },
		{ id: 'c2', name: 'Vienna', country: 'Austria', people: 1982000, area: 415 },
		{ id: 'c3', name: 'Oslo', country: 'Norway', people: 709000, area: 454 },
	]

	const columns: ColumnDef<City>[] = [
		// A city has no name to hide: the column stays.
		{ id: 'name', header: 'City', width: 140, hideable: false },
		{ id: 'country', header: 'Country', width: 140 },
		{ id: 'people', header: 'People', width: 130, format: 'integer' },
		{ id: 'area', header: 'Area, km²', width: 130, format: 'integer' },
	]

	const controller = createTableController()
	let visibility = $state.raw<ColumnVisibility>({})
	let pinning = $state.raw<ColumnPinning>({})
</script>

<div>
	<Button onclick={() => controller.toggleColumnVisibility('country')}>
		{visibility.country === false ? 'Show' : 'Hide'} the country
	</Button>
	<Button onclick={() => controller.pinColumn('name', pinning.start?.includes('name') ? null : 'start')}>
		{pinning.start?.includes('name') ? 'Free' : 'Pin'} the city
	</Button>
	<Button onclick={() => controller.resetColumnWidths()}>Reset the widths</Button>
</div>
<Table
	bind:columnVisibility={visibility}
	bind:columnPinning={pinning}
	rows={cities}
	{columns}
	{controller}
	resizable
	reorderable
	aria-label="Cities"
/>
