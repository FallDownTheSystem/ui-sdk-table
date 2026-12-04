<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Order = {
	id: string
	done: boolean
	order: string
	customer: string
	city: string
	total: number
}

const columns: ColumnDef<Order>[] = [
	// A lead column stays first, whatever the order says.
	{ id: 'done', header: 'Done', lead: true, value: (row) => (row.done ? '✓' : '') },
	// This column cannot be picked up.
	{ id: 'order', header: 'Order', reorderable: false },
	{ id: 'customer', header: 'Customer' },
	{ id: 'city', header: 'City' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const orders: Order[] = [
	{ id: 'o1', done: true, order: 'A-1001', customer: 'Lena Fischer', city: 'Graz', total: 64.5 },
	{ id: 'o2', done: false, order: 'A-1002', customer: 'Omar Haddad', city: 'Linz', total: 129 },
	{ id: 'o3', done: false, order: 'A-1003', customer: 'Sofia Rossi', city: 'Bozen', total: 18.9 },
]
</script>

<template>
	<div class="moves">
		<Table :rows="orders" :columns="columns" reorderable aria-label="Orders to pack" />
	</div>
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
