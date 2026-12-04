<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef, type ColumnPinning } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Part = { id: string; part: string; maker: string; stock: number; price: number; bin: string }

const columns: ColumnDef<Part>[] = [
	// A lead column: first, and sticks with the first column pinned to the start.
	{ id: 'line', header: '#', lead: true, width: 50, value: (row) => row.id.slice(1) },
	{ id: 'part', header: 'Part', width: 150 },
	{ id: 'maker', header: 'Maker', width: 120 },
	{ id: 'stock', header: 'Stock', width: 90, format: 'integer' },
	{ id: 'price', header: 'Price', width: 90, format: 'decimal' },
	{ id: 'bin', header: 'Bin', width: 90 },
]

const parts: Part[] = [
	{ id: 'p1', part: 'Brake pads', maker: 'Brembo', stock: 24, price: 39.9, bin: 'C-12' },
	{ id: 'p2', part: 'Oil filter', maker: 'Mann', stock: 140, price: 8.5, bin: 'A-03' },
	{ id: 'p3', part: 'Spark plug', maker: 'NGK', stock: 310, price: 6.2, bin: 'A-07' },
	{ id: 'p4', part: 'Wiper blade', maker: 'Bosch', stock: 56, price: 14, bin: 'D-01' },
]

const controller = createTableController()
const pinning = shallowRef<ColumnPinning>({})
const isPinned = () => !!pinning.value.start?.includes('part')
</script>

<template>
	<div>
		<Button @click="controller.pinColumn('part', isPinned() ? null : 'start')">
			{{ isPinned() ? 'Free' : 'Pin' }} the part
		</Button>
	</div>
	<div class="pins">
		<Table
			v-model:column-pinning="pinning"
			:rows="parts"
			:columns="columns"
			:controller="controller"
			reorderable
			aria-label="Parts in stock"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
.pins :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
</style>
