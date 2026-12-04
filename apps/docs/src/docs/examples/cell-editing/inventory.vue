<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Item = { id: string; item: string; count: number; cost: number; retired: boolean }

const wholeCount: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) >= 0
				? { value }
				: { issues: [{ message: 'Count whole items, zero or more.' }] },
	},
}

// A retired item keeps its numbers: a function of the row says which cells open.
const open = (row: Item) => !row.retired
const columns: ColumnDef<Item>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'count', header: 'Count', format: 'integer', editable: open, schema: wholeCount },
	{
		id: 'cost',
		header: 'Unit cost',
		format: 'currency',
		formatOptions: { currency: 'EUR' },
		editable: open,
	},
	{ id: 'note', header: 'Note', value: (row) => (row.retired ? 'Retired' : ''), editable: false },
]

const rows = shallowRef<Item[]>([
	{ id: 'lamp', item: 'Desk lamp', count: 8, cost: 34, retired: false },
	{ id: 'chair', item: 'Office chair', count: 14, cost: 129, retired: false },
	{ id: 'fax', item: 'Fax machine', count: 2, cost: 210, retired: true },
	{ id: 'screen', item: 'Monitor 27"', count: 11, cost: 245, retired: false },
	{ id: 'dock', item: 'USB-C dock', count: 6, cost: 89, retired: false },
])

const value = computed(() =>
	new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(
		rows.value.reduce((sum, row) => sum + row.count * row.cost, 0),
	),
)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		locale="en-US"
		aria-label="Inventory"
		@cell-edit="(edits: readonly CellEdit<Item>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p class="total">Stock value: <strong>{{ value }}</strong></p>
</template>

<style scoped>
:deep(td[data-editable]) {
	cursor: text;
}
:deep(td:not([data-editable])) {
	color: light-dark(#64748b, #a1a1aa);
}
.total {
	text-align: end;
	font-variant-numeric: tabular-nums;
}
</style>
