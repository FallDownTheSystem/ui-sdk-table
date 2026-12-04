<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Cost = { id: string; item: string; amount: number }

const columns: ColumnDef<Cost>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'amount', header: 'Amount', format: 'integer' },
]

const budgets: Record<string, Cost[]> = {
	Lisbon: [
		{ id: 'l1', item: 'Flights', amount: 640 },
		{ id: 'l2', item: 'Hotel', amount: 900 },
		{ id: 'l3', item: 'Meals', amount: 300 },
	],
	Oslo: [
		{ id: 'o1', item: 'Train', amount: 220 },
		{ id: 'o2', item: 'Cabin', amount: 1100 },
		{ id: 'o3', item: 'Meals', amount: 420 },
	],
}
const trip = shallowRef('Lisbon')
const rows = shallowRef<Cost[]>(budgets.Lisbon ?? [])

const controller = createTableController()
const view = useTableView(controller)

// Other rows are another document: an undo must not reach into the budget before.
function open(name: string) {
	if (trip.value === name) return
	budgets[trip.value] = rows.value
	trip.value = name
	rows.value = budgets[name] ?? []
	controller.clearHistory()
}
</script>

<template>
	<div role="toolbar" aria-label="Budget" class="buttons">
		<button type="button" :aria-pressed="trip === 'Lisbon'" @click="open('Lisbon')">Lisbon</button>
		<button type="button" :aria-pressed="trip === 'Oslo'" @click="open('Oslo')">Oslo</button>
		<button type="button" :disabled="!view?.canUndo" @click="controller.undo()">Undo</button>
		<button type="button" :disabled="!view?.canRedo" @click="controller.redo()">Redo</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		:aria-label="`Trip budget, ${trip}`"
		@cell-edit="(edits: readonly CellEdit<Cost>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
.buttons [aria-pressed='true'] {
	font-weight: 600;
}
</style>
