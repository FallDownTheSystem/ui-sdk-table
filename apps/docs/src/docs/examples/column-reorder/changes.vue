<script setup lang="ts">
import { Table, type ColumnDef, type TableChangeDetails } from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Crop = { id: string; crop: string; field: string; sown: string; tonnes: number }

const columns: ColumnDef<Crop>[] = [
	{ id: 'crop', header: 'Crop' },
	{ id: 'field', header: 'Field' },
	{ id: 'sown', header: 'Sown', format: 'date' },
	{ id: 'tonnes', header: 'Tonnes', format: 'decimal' },
]

const crops: Crop[] = [
	{ id: 'c1', crop: 'Wheat', field: 'North', sown: '2026-03-14', tonnes: 41.2 },
	{ id: 'c2', crop: 'Barley', field: 'River', sown: '2026-03-29', tonnes: 27.8 },
	{ id: 'c3', crop: 'Oats', field: 'Hill', sown: '2026-04-06', tonnes: 15.5 },
]

const log = ref<string[]>([])
function changed(value: readonly string[], details: TableChangeDetails) {
	log.value = [`${value.join(', ')}: ${details.reason}`, ...log.value].slice(0, 4)
}
</script>

<template>
	<div class="moves">
		<Table
			:rows="crops"
			:columns="columns"
			reorderable
			locale="en-GB"
			aria-label="Harvest"
			@column-order-change="changed"
		/>
	</div>
	<ol aria-label="Changes of the order" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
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
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 6.4em;
}
</style>
