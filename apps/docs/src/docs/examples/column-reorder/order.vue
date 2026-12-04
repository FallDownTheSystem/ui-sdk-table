<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Planet = { id: string; name: string; moons: number; day: number; year: number }

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons', format: 'integer' },
	{ id: 'day', header: 'Day, hours', format: 'decimal' },
	{ id: 'year', header: 'Year, days', format: 'integer' },
]

const planets: Planet[] = [
	{ id: 'p1', name: 'Mercury', moons: 0, day: 4222.6, year: 88 },
	{ id: 'p2', name: 'Venus', moons: 0, day: 2802, year: 225 },
	{ id: 'p3', name: 'Earth', moons: 1, day: 24, year: 365 },
	{ id: 'p4', name: 'Mars', moons: 2, day: 24.7, year: 687 },
]

// Empty until a person moves a column: then it holds every id in its place.
const order = shallowRef<readonly string[]>([])
</script>

<template>
	<div class="moves">
		<Table
			v-model:column-order="order"
			:rows="planets"
			:columns="columns"
			reorderable
			aria-label="Planets"
		/>
	</div>
	<p data-testid="order">Order: {{ order.length ? order.join(', ') : 'as defined' }}</p>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
</style>
