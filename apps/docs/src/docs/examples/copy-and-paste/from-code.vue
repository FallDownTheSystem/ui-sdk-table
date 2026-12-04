<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Grade = { id: string; name: string; essay: number; exam: number }

const columns: ColumnDef<Grade>[] = [
	{ id: 'name', header: 'Student', editable: false },
	{ id: 'essay', header: 'Essay', format: 'integer' },
	{ id: 'exam', header: 'Exam', format: 'integer' },
]

const rows = shallowRef<Grade[]>([
	{ id: 'g1', name: 'Ada', essay: 72, exam: 81 },
	{ id: 'g2', name: 'Kofi', essay: 64, exam: 70 },
	{ id: 'g3', name: 'Ines', essay: 88, exam: 79 },
])
const text = shallowRef('')

const controller = createTableController()

// `copyCells` gives the text of a copy; the app decides where it goes.
function copyOut() {
	controller.selectCells({ rowId: 'g1', columnId: 'essay' }, { rowId: 'g3', columnId: 'exam' })
	text.value = controller.copyCells()
}

// `pasteCells` puts the text in from the first selected cell on, as Control or Command with V does.
function pasteIn() {
	controller.selectCells({ rowId: 'g1', columnId: 'essay' })
	void controller.pasteCells(text.value)
}
</script>

<template>
	<div role="toolbar" aria-label="Scores" class="buttons">
		<button type="button" @click="copyOut">Copy scores</button>
		<button type="button" :disabled="!text" @click="pasteIn">Paste scores</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Course grades"
		@cell-edit="(edits: readonly CellEdit<Grade>[]) => (rows = applyEdits(rows, edits))"
	/>
	<label class="text">
		Text of the copy
		<textarea v-model="text" rows="3" />
	</label>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.text {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.text textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	inline-size: 12em;
}
</style>
