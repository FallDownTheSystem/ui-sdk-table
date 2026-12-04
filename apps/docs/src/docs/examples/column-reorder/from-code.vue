<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Run = { id: string; runner: string; club: string; time: string; age: number }

const columns: ColumnDef<Run>[] = [
	{ id: 'runner', header: 'Runner' },
	{ id: 'club', header: 'Club' },
	{ id: 'time', header: 'Time' },
	{ id: 'age', header: 'Age', format: 'integer' },
]

const runs: Run[] = [
	{ id: 'r1', runner: 'Ines Duarte', club: 'Porto Runners', time: '38:12', age: 34 },
	{ id: 'r2', runner: 'Karl Berg', club: 'Bergen IL', time: '39:05', age: 41 },
	{ id: 'r3', runner: 'Mei Tanaka', club: 'Osaka AC', time: '40:47', age: 29 },
]

const controller = createTableController()
</script>

<template>
	<div>
		<Button @click="controller.moveColumn('time', 0)">Time first</Button>
		<Button @click="controller.setColumnOrder(['runner', 'age', 'time'])">Runner, age, time</Button>
		<Button @click="controller.resetColumnOrder()">Reset the order</Button>
	</div>
	<div class="moves">
		<Table
			:rows="runs"
			:columns="columns"
			:controller="controller"
			reorderable
			aria-label="Race results"
		/>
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
