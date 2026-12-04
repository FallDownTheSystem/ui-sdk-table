<script lang="ts">
	import type { FootSlotProps } from '@ui-sdk-table/core/reference'
	import type { AggregateName, ColumnAggregates, ColumnDef } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

	type Trip = { id: string; city: string; nights: number; cost: number }

	const trips: Trip[] = [
		{ id: 't1', city: 'Lisbon', nights: 3, cost: 420 },
		{ id: 't2', city: 'Vienna', nights: 2, cost: 380 },
		{ id: 't3', city: 'Krakow', nights: 4, cost: 310 },
	]

	const columns: ColumnDef<Trip>[] = [
		{ id: 'city', header: 'City' },
		{ id: 'nights', header: 'Nights', format: 'integer', aggregate: 'sum' },
		{ id: 'cost', header: 'Cost', format: 'integer', aggregate: 'sum' },
	]

	// The app holds the function of each total. A column without an entry keeps its `aggregate`.
	let aggregates = $state.raw<ColumnAggregates>({})
	const choices: AggregateName[] = ['sum', 'mean', 'max']
</script>

{#snippet foot({ column, text, aggregate, setAggregate }: FootSlotProps<Trip>)}
	{#if aggregate}
		{text}
		{#each choices as name (name)}
			<Button aria-label={`${name} of ${column.header}`} aria-pressed={aggregate === name} onclick={() => setAggregate(name)}>{name}</Button>
		{/each}
	{/if}
{/snippet}
<Table
	bind:columnAggregates={aggregates}
	rows={trips}
	{columns}
	aria-label="Trips of the year"
	snippets={{ foot }}
/>
