<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Reading = { id: string; day: string; north: number | null; south: number | null }

const columns: ColumnDef<Reading>[] = [
	{ id: 'day', header: 'Day', editable: false },
	{ id: 'north', header: 'North', format: 'integer' },
	{ id: 'south', header: 'South', format: 'integer' },
]

const rows = shallowRef<Reading[]>([
	{ id: 'd1', day: 'Mon', north: 40, south: 12 },
	{ id: 'd2', day: 'Tue', north: 45, south: 12 },
	{ id: 'd3', day: 'Wed', north: null, south: null },
	{ id: 'd4', day: 'Thu', north: null, south: null },
	{ id: 'd5', day: 'Fri', north: null, south: null },
])
</script>

<template>
	<div class="drawn">
		<Table
			:rows="rows"
			:columns="columns"
			cell-selection
			editable
			fill-handle
			aria-label="Meter readings"
			@cell-edit="(edits: readonly CellEdit<Reading>[]) => (rows = applyEdits(rows, edits))"
		/>
	</div>
</template>

<style scoped>
.drawn :deep([data-slot='table-cell']) {
	position: relative;
}
.drawn :deep([data-slot='table-fill-handle']) {
	position: absolute;
	inset-block-end: -4px;
	inset-inline-end: -4px;
	inline-size: 8px;
	block-size: 8px;
	background: teal;
	border: 1px solid white;
	cursor: crosshair;
	touch-action: none;
}
/* The cells that the drag would fill, with a dashed line around them. */
.drawn :deep([data-fill-target]) {
	background: color-mix(in oklab, teal 12%, Canvas);
	box-shadow:
		var(--top, 0 0 #0000), var(--right, 0 0 #0000), var(--bottom, 0 0 #0000), var(--left, 0 0 #0000);
}
.drawn :deep([data-fill-edge~='top']) {
	--top: inset 0 2px 0 teal;
}
.drawn :deep([data-fill-edge~='right']) {
	--right: inset -2px 0 0 teal;
}
.drawn :deep([data-fill-edge~='bottom']) {
	--bottom: inset 0 -2px 0 teal;
}
.drawn :deep([data-fill-edge~='left']) {
	--left: inset 2px 0 0 teal;
}
.drawn :deep([data-filling]) {
	cursor: crosshair;
}
</style>
