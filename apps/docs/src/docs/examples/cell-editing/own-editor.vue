<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Order = { id: string; customer: string; status: string }

const statuses = ['New', 'Packed', 'Shipped', 'Delivered']

const columns: ColumnDef<Order>[] = [
	{ id: 'id', header: 'Order', editable: false },
	{ id: 'customer', header: 'Customer', editable: false },
	{ id: 'status', header: 'Status' },
]

const rows = shallowRef<Order[]>([
	{ id: '1041', customer: 'Leo Martin', status: 'New' },
	{ id: '1042', customer: 'Ada Okafor', status: 'Packed' },
	{ id: '1043', customer: 'Tomas Novak', status: 'Shipped' },
	{ id: '1044', customer: 'Maya Chen', status: 'New' },
])

// The control of a slot takes focus itself when the table shows it.
const focus = (el: unknown) => {
	if (el instanceof HTMLElement) queueMicrotask(() => el.focus())
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		aria-label="Orders"
		@cell-edit="(edits: readonly CellEdit<Order>[]) => (rows = applyEdits(rows, edits))"
	>
		<!-- `edit-status` replaces the editor of one column; `editor` would replace all. -->
		<template #edit-status="{ row, value, save, cancel }">
			<select
				:ref="focus"
				class="status-editor"
				:aria-label="`Status of order ${row.id}`"
				:value="value"
				@change="save(($event.target as HTMLSelectElement).value, $event)"
				@keydown.escape.stop.prevent="cancel()"
				@keydown.stop
			>
				<option v-for="status in statuses" :key="status">{{ status }}</option>
			</select>
		</template>
	</Table>
</template>

<style scoped>
.status-editor {
	font: inherit;
	inline-size: 100%;
}
</style>
