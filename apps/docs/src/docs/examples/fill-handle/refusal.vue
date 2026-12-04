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

type Stock = { id: string; day: string; left: number | null }

// Any Standard Schema works: Zod, Valibot, ArkType. This one is written by hand.
const notNegative: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			value === null || Number(value) >= 0
				? { value }
				: { issues: [{ message: 'Stock cannot go below zero.' }] },
	},
}

const columns: ColumnDef<Stock>[] = [
	{ id: 'day', header: 'Day', editable: false },
	{ id: 'left', header: 'Left', format: 'integer', schema: notNegative },
]

const rows = shallowRef<Stock[]>([
	{ id: 'd1', day: 'Mon', left: 3 },
	{ id: 'd2', day: 'Tue', left: 2 },
	{ id: 'd3', day: 'Wed', left: null },
	{ id: 'd4', day: 'Thu', left: null },
	{ id: 'd5', day: 'Fri', left: null },
])
const said = shallowRef('')

const controller = createTableController()

// The series 3, 2 goes on with 1, 0 and -1. The schema refuses -1, so no cell changes.
function fillTo(rowId: string) {
	controller.selectCells({ rowId: 'd1', columnId: 'left' }, { rowId, columnId: 'left' })
	try {
		void controller.fillCells('down', 2)
		said.value = 'Filled.'
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Fill the stock" class="buttons">
		<button type="button" @click="fillTo('d4')">Fill to Thu</button>
		<button type="button" @click="fillTo('d5')">Fill to Fri</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Stock countdown"
		@cell-edit="(edits: readonly CellEdit<Stock>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p v-if="said">{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
