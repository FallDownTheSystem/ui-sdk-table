<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Score = { id: string; player: string; points: number }

const columns: ColumnDef<Score>[] = [
	{ id: 'player', header: 'Player', editable: false },
	{ id: 'points', header: 'Points', format: 'integer' },
]

const rows = shallowRef<Score[]>([
	{ id: 'p1', player: 'Kofi', points: 0 },
	{ id: 'p2', player: 'Ines', points: 0 },
])

const controller = createTableController()
const view = useTableView(controller)
const kept = computed(() => (view.value ? controller.getHistory().entries.length : 0))

function score(id: string) {
	const row = rows.value.find((item) => item.id === id)
	if (row) void controller.editCell(id, 'points', row.points + 1)
}
</script>

<template>
	<div role="toolbar" aria-label="Score" class="buttons">
		<button type="button" @click="score('p1')">Point for Kofi</button>
		<button type="button" @click="score('p2')">Point for Ines</button>
		<button type="button" :disabled="!view?.canUndo" @click="controller.undo()">Undo</button>
	</div>
	<!-- Three steps at most: an older one goes when a new one comes. -->
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		:history="{ limit: 3 }"
		aria-label="Scoreboard"
		@cell-edit="(edits: readonly CellEdit<Score>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p>{{ kept }} of 3 steps kept.</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
