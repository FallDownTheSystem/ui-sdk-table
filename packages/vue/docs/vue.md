# Vue

Compose your app’s table from native Vue parts, with slots for its content and bindings for its state.

For exact imports and part signatures, see the [Vue API reference](./api-vue.md).

## Install

```sh
pnpm add @ui-sdk-table/vue
```

Use Vue 3.5 or newer. See [Installation](./installation.md) for peer dependencies and TypeScript setup.

## Start with parts

Use `TableRoot` to connect the table primitive. Add the head, body, rows and cells you need. Give the root an accessible name, each row a stable id and each cell its grid coordinates.

```vue title="parts.vue"
<script setup lang="ts">
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRoot,
	TableRow,
	type ColumnDef,
} from '@ui-sdk-table/vue'

type Planet = { id: string; name: string; moons: number }

const planets: Planet[] = [
	{ id: 'mars', name: 'Mars', moons: 2 },
	{ id: 'jupiter', name: 'Jupiter', moons: 95 },
	{ id: 'saturn', name: 'Saturn', moons: 146 },
]

// `TableRoot` is not generic: its columns are `ColumnDef` of rows of an unknown type.
const columns: ColumnDef[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons' },
]
</script>

<template>
	<!-- The root takes the options of the table. Each part gets a key of its own as `value`, and its place in the grid. -->
	<TableRoot :rows="planets" :columns="columns" aria-label="Planets and their moons">
		<TableHead>
			<TableHeaderRow value="header" :index="0">
				<TableHeaderCell
					v-for="(column, col) in columns"
					:key="column.id"
					:value="`h|${column.id}`"
					:row="0"
					:col="col"
					header
				>
					{{ column.header }}
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<TableRow
				v-for="(planet, index) in planets"
				:key="planet.id"
				:value="planet.id"
				:index="index + 1"
			>
				<TableCell :value="`${planet.id}|name`" :row="index + 1" :col="0">{{
					planet.name
				}}</TableCell>
				<TableCell :value="`${planet.id}|moons`" :row="index + 1" :col="1">{{
					planet.moons
				}}</TableCell>
			</TableRow>
		</TableBody>
	</TableRoot>
</template>
```

Tab to the table, then use the arrow keys to move between planets and their moon counts.

## Study the complete table

For a working example of the full composition, import `Table` from `@ui-sdk-table/vue/reference`. The reference generates the header, rows and cells, exposes scoped slots and supports `v-model`. Use it to learn or prototype. It is not a finished table design and is not the recommended starting point for an app.

- [Reference implementation](./reference-implementation.md) explains how this example differs from the parts.
- [First table](./first-table.md) shows the reference with data, sorting and styles.
- [State and events](./state-and-events.md) shows how to accept or refuse changes.
