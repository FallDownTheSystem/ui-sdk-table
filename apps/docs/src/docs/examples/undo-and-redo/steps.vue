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

type Shift = { id: string; name: string; mon: string; tue: string; wed: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
]

const rows = shallowRef<Shift[]>([
	{ id: 'h1', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Late' },
	{ id: 'h2', name: 'Leo', mon: 'Late', tue: '', wed: '' },
	{ id: 'h3', name: 'Maya', mon: '', tue: 'Late', wed: 'Early' },
])

const controller = createTableController()
const view = useTableView(controller)
// The steps are no state of the view, so they are read again when the view changes.
const history = computed(() => (view.value ? controller.getHistory() : undefined))
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		aria-label="Shift plan"
		@cell-edit="(edits: readonly CellEdit<Shift>[]) => (rows = applyEdits(rows, edits))"
	/>
	<ol v-if="history?.entries.length" aria-label="Steps" class="steps">
		<li
			v-for="(entry, index) in history.entries"
			:key="entry.id"
			:data-undone="index >= history.position ? '' : undefined"
		>
			{{ entry.reason }} by {{ entry.source }}, {{ entry.cells }}
			{{ entry.cells === 1 ? 'cell' : 'cells' }}
		</li>
	</ol>
	<p v-else>No steps yet.</p>
</template>

<style scoped>
.steps {
	margin: 0;
	padding-inline-start: 1.5rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
}
.steps [data-undone] {
	opacity: 0.5;
	text-decoration: line-through;
}
</style>
