<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type FillWay,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Plan = { id: string; item: string; q1: number | null; q2: number | null; q3: number | null }

const columns: ColumnDef<Plan>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'q1', header: 'Q1', format: 'integer' },
	{ id: 'q2', header: 'Q2', format: 'integer' },
	{ id: 'q3', header: 'Q3', format: 'integer' },
]

const rows = shallowRef<Plan[]>([
	{ id: 'p1', item: 'Hosting', q1: 300, q2: null, q3: null },
	{ id: 'p2', item: 'Support', q1: 120, q2: null, q3: null },
	{ id: 'p3', item: 'Licences', q1: null, q2: null, q3: null },
])
const said = shallowRef('')

// `fillCells` needs no fill handle: it fills the selected cells from their first line.
const controller = createTableController()

function fill(way: FillWay) {
	controller.selectCells({ rowId: 'p1', columnId: 'q1' }, { rowId: 'p3', columnId: 'q3' })
	try {
		void controller.fillCells(way)
		said.value = ''
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}

function fillOneRow() {
	controller.selectCells({ rowId: 'p1', columnId: 'q1' }, { rowId: 'p1', columnId: 'q3' })
	try {
		void controller.fillCells('down')
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Fill" class="buttons">
		<button type="button" @click="fill('forward')">Fill forward</button>
		<button type="button" @click="fill('down')">Fill down</button>
		<button type="button" @click="fillOneRow">Fill down in one row</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Quarterly plan"
		@cell-edit="(edits: readonly CellEdit<Plan>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p v-if="said">{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
</style>
