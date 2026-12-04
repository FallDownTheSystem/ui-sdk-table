<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Stock = { id: string; item: string; north: number; south: number; east: number }

const columns: ColumnDef<Stock>[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'north', header: 'North', format: 'integer' },
	{ id: 'south', header: 'South', format: 'integer' },
	{ id: 'east', header: 'East', format: 'integer' },
]

const rows: Stock[] = [
	{ id: 's1', item: 'Chairs', north: 120, south: 84, east: 40 },
	{ id: 's2', item: 'Desks', north: 32, south: 51, east: 18 },
	{ id: 's3', item: 'Lamps', north: 210, south: 160, east: 95 },
	{ id: 's4', item: 'Shelves', north: 44, south: 12, east: 63 },
]
</script>

<template>
	<!-- The table marks the cells. Each rule below reads one attribute. -->
	<div class="marked">
		<Table :rows="rows" :columns="columns" cell-selection aria-label="Stock by region" />
	</div>
</template>

<style scoped>
/* A selected cell gets a warm tint, and draws each side that is an edge of the range. */
.marked :deep([data-slot='table-cell'][data-selected]) {
	background: color-mix(in oklab, orange 18%, Canvas);
	box-shadow:
		var(--top, 0 0 #0000), var(--right, 0 0 #0000), var(--bottom, 0 0 #0000), var(--left, 0 0 #0000);
}
.marked :deep([data-range-edge~='top']) {
	--top: inset 0 3px 0 darkorange;
}
.marked :deep([data-range-edge~='right']) {
	--right: inset -3px 0 0 darkorange;
}
.marked :deep([data-range-edge~='bottom']) {
	--bottom: inset 0 -3px 0 darkorange;
}
.marked :deep([data-range-edge~='left']) {
	--left: inset 3px 0 0 darkorange;
}
/* The active cell stays plain inside the tint, as in a spreadsheet. */
.marked :deep([data-slot='table-cell'][data-active][data-selected]) {
	background: Canvas;
}
</style>
