<script setup lang="ts">
import { Table, type CellRange, type ColumnDef } from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Score = { id: string; team: string; q1: number; q2: number; q3: number }

const columns: ColumnDef<Score>[] = [
	{ id: 'team', header: 'Team' },
	{ id: 'q1', header: 'Q1', format: 'integer' },
	{ id: 'q2', header: 'Q2', format: 'integer' },
	{ id: 'q3', header: 'Q3', format: 'integer' },
]

const rows: Score[] = [
	{ id: 't1', team: 'Otters', q1: 12, q2: 18, q3: 9 },
	{ id: 't2', team: 'Herons', q1: 15, q2: 11, q3: 20 },
	{ id: 't3', team: 'Foxes', q1: 8, q2: 14, q3: 16 },
]

const range = ref<CellRange | null>(null)
const log = ref<string[]>([])
const say = (line: string) => (log.value = [line, ...log.value].slice(0, 4))
const size = (value: CellRange | null) =>
	value
		? `${Math.abs(value.end.row - value.anchor.row) + 1} × ${Math.abs(value.end.col - value.anchor.col) + 1}`
		: 'none'
</script>

<template>
	<Table
		v-model:cell-range="range"
		:rows="rows"
		:columns="columns"
		cell-selection
		aria-label="Scores by quarter"
		@cell-range-change="(value, details) => say(`change: ${size(value)}, ${details.reason}`)"
		@cell-range-commit="(value) => say(`commit: ${size(value)}`)"
	/>
	<ol aria-label="Changes of the range" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
</template>

<style scoped>
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 6.4em;
}
</style>
