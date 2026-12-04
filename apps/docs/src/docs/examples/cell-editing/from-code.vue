<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Product = { id: string; name: string; price: number; stock: number }

const zeroOrMore: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			typeof value === 'number' && value >= 0
				? { value }
				: { issues: [{ message: 'Stock is zero or more.' }] },
	},
}

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', editable: false },
	{ id: 'price', header: 'Price', format: 'decimal', numberKeyboard: true },
	{ id: 'stock', header: 'In stock', format: 'integer', numberKeyboard: true, schema: zeroOrMore },
]

const rows = shallowRef<Product[]>([
	{ id: 'tea', name: 'Green tea', price: 6.5, stock: 40 },
	{ id: 'coffee', name: 'Dark coffee', price: 9.9, stock: 12 },
	{ id: 'cookies', name: 'Oat cookies', price: 3.2, stock: 75 },
])
const controller = createTableController()
const last = shallowRef('Nothing edited yet.')

function onCellEdit(edits: readonly CellEdit<Product>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	const [edit] = edits
	if (edit) last.value = `${edit.row.name}: ${edit.previous} to ${edit.value}, by ${details.reason}`
}

function setStock(id: string, value: number) {
	try {
		void controller.editCell(id, 'stock', value)
	} catch (error) {
		last.value = `Refused: ${error instanceof Error ? error.message : String(error)}`
	}
}
const stockOf = (id: string) => rows.value.find((row) => row.id === id)?.stock ?? 0
</script>

<template>
	<div class="actions">
		<Button @click="setStock('tea', stockOf('tea') + 10)">Add 10 tea</Button>
		<Button @click="setStock('tea', -5)">Set tea to -5</Button>
		<Button @click="controller.startEdit('coffee', 'price')">Edit coffee price</Button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		aria-label="Stock"
		@cell-edit="onCellEdit"
	/>
	<p role="status">{{ last }}</p>
</template>

<style scoped>
.actions {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin-block-end: 8px;
}
</style>
