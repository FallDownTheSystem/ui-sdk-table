<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Order = { id: string; item: string; qty: number }

// Any Standard Schema works: Zod, Valibot, ArkType. This one is written by hand.
const wholeQty: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) > 0
				? { value }
				: { issues: [{ message: 'A quantity is a whole number above zero.' }] },
	},
}

const columns: ColumnDef<Order>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'qty', header: 'Qty', format: 'integer', schema: wholeQty },
]

const rows = shallowRef<Order[]>([
	{ id: 'o1', item: 'Notebooks', qty: 10 },
	{ id: 'o2', item: 'Pens', qty: 40 },
	{ id: 'o3', item: 'Folders', qty: 12 },
])
const said = shallowRef('Nothing pasted yet.')

const controller = createTableController()

// The same text a person pastes with Control or Command with V.
function paste(text: string) {
	controller.selectCells({ rowId: 'o1', columnId: 'qty' })
	try {
		void controller.pasteCells(text)
		said.value = 'Pasted.'
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Paste quantities" class="buttons">
		<button type="button" @click="paste('20\n50\n15')">Paste 20, 50, 15</button>
		<button type="button" @click="paste('25\n-5\n30')">Paste 25, -5, 30</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Office order"
		@cell-edit="(edits: readonly CellEdit<Order>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p>{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
