<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Contact = { id: string; name: string; city: string; seats: number | null }

const columns: ColumnDef<Contact>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'city', header: 'City' },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

// Empty rows with stable ids wait for the import.
const rows = shallowRef<Contact[]>(
	['c1', 'c2', 'c3', 'c4', 'c5'].map((id) => ({ id, name: '', city: '', seats: null })),
)
const text = shallowRef('Ada Lovell\tLondon\t2\nTomas Ruiz\tMadrid\t1\nMaya Chen\tToronto\t3')
const said = shallowRef('')

const controller = createTableController()

function load() {
	controller.selectCells({ rowId: 'c1', columnId: 'name' })
	try {
		void controller.pasteCells(text.value.trim())
		said.value = ''
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<label class="text">
		Rows copied from Excel
		<textarea v-model="text" rows="4" />
	</label>
	<div><button type="button" @click="load">Import</button></div>
	<p v-if="said">{{ said }}</p>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Guest list"
		@cell-edit="(edits: readonly CellEdit<Contact>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
.text {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.text textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	tab-size: 12;
	max-inline-size: 28em;
}
</style>
