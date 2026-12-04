<script lang="ts">
	import type { ColumnDef } from '@ui-sdk-table/core'
	import {
		TableBody,
		TableCell,
		TableHead,
		TableHeaderCell,
		TableHeaderRow,
		TableRoot,
		TableRow,
	} from '@ui-sdk-table/svelte'

	type Planet = { id: string; name: string; moons: number }

	const planets: Planet[] = [
		{ id: 'mars', name: 'Mars', moons: 2 },
		{ id: 'jupiter', name: 'Jupiter', moons: 95 },
		{ id: 'saturn', name: 'Saturn', moons: 146 },
	]

	const columns: ColumnDef<Planet>[] = [
		{ id: 'name', header: 'Planet' },
		{ id: 'moons', header: 'Moons' },
	]
</script>

<TableRoot rows={planets} {columns} aria-label="Planets and their moons">
	<TableHead>
		<TableHeaderRow value="header" index={0}>
			{#each columns as column, col (column.id)}
				<TableHeaderCell value={`h|${column.id}`} row={0} {col} header>{column.header}</TableHeaderCell>
			{/each}
		</TableHeaderRow>
	</TableHead>
	<TableBody>
		{#each planets as planet, index (planet.id)}
			<TableRow value={planet.id} index={index + 1}>
				<TableCell value={`${planet.id}|name`} row={index + 1} col={0}>{planet.name}</TableCell>
				<TableCell value={`${planet.id}|moons`} row={index + 1} col={1}>{planet.moons}</TableCell>
			</TableRow>
		{/each}
	</TableBody>
</TableRoot>
