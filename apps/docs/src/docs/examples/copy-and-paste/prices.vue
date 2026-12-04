<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Price = { id: string; product: string; price: number }

// A supplier writes "€ 4,20". The `parse` of the column reads that, so a paste of the list works.
const euros = (text: string): number => Number(text.replace(/[€\s]/g, '').replace(',', '.'))

const columns: ColumnDef<Price>[] = [
	{ id: 'product', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'currency',
		formatOptions: { currency: 'EUR' },
		parse: euros,
	},
]

const rows = shallowRef<Price[]>([
	{ id: 'p1', product: 'Oat milk', price: 1.9 },
	{ id: 'p2', product: 'Rye bread', price: 3.4 },
	{ id: 'p3', product: 'Olive oil', price: 8.5 },
	{ id: 'p4', product: 'Lentils', price: 2.1 },
])
const list = '€ 2,05\n€ 3,60\n€ 8,90\n€ 2,25'
const last = shallowRef('')

function onCellEdit(edits: readonly CellEdit<Price>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.map((edit) => edit.row.product).join(', ')}`
}
</script>

<template>
	<label class="list">
		New prices from the supplier
		<textarea readonly rows="4" :value="list" />
	</label>
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		locale="en-US"
		aria-label="Price list"
		@cell-edit="onCellEdit"
	/>
	<p v-if="last">Last report: {{ last }}</p>
</template>

<style scoped>
.list {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.list textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	inline-size: 10em;
	resize: none;
}
</style>
