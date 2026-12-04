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

type Mark = {
	id: string
	name: string
	quiz: number | null
	lab: number | null
	final: number | null
}

const columns: ColumnDef<Mark>[] = [
	{ id: 'name', header: 'Student', editable: false },
	{ id: 'quiz', header: 'Quiz', format: 'integer' },
	{ id: 'lab', header: 'Lab', format: 'integer' },
	{ id: 'final', header: 'Final', format: 'integer' },
]

const rows = shallowRef<Mark[]>([
	{ id: 'm1', name: 'Ada', quiz: 8, lab: 17, final: 74 },
	{ id: 'm2', name: 'Kofi', quiz: 6, lab: 15, final: 68 },
	{ id: 'm3', name: 'Ines', quiz: 9, lab: 19, final: 88 },
	{ id: 'm4', name: 'Tomas', quiz: 7, lab: 12, final: 61 },
])

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Edit" class="buttons">
		<button type="button" :disabled="!view?.canUndo" @click="controller.undo()">Undo</button>
		<button type="button" :disabled="!view?.canRedo" @click="controller.redo()">Redo</button>
	</div>
	<!-- With `sheet`, Delete, a cut, a paste and a fill are each one step. -->
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		aria-label="Grade book"
		@cell-edit="(edits: readonly CellEdit<Mark>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
