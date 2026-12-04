<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellAttrsContext,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Slot = { id: string; hour: string; mon: string; tue: string; wed: string; thu: string }

const days = ['mon', 'tue', 'wed', 'thu'] as const
const columns: ColumnDef<Slot>[] = [
	{ id: 'hour', header: 'Hour', editable: false },
	...days.map((id) => ({ id, header: id[0]!.toUpperCase() + id.slice(1) })),
]

const rows = shallowRef<Slot[]>(
	['9:00', '10:00', '11:00', '12:00', '13:00'].map((hour) => ({
		id: hour,
		hour,
		mon: 'Busy',
		tue: 'Busy',
		wed: 'Busy',
		thu: 'Busy',
	})),
)

const controller = createTableController()
const view = useTableView(controller)
// A paste of one value repeats it over the whole range, in one report and with the checks of each column.
const mark = (text: 'Free' | 'Busy') => controller.pasteCells(text)
// A free hour is marked for its style.
const cellAttrs = (context: CellAttrsContext<Slot>) =>
	context.kind === 'cell' && context.value === 'Free' ? { 'data-free': '' } : undefined
</script>

<template>
	<div role="toolbar" aria-label="Mark the selected hours" class="buttons">
		<button type="button" :disabled="!view?.cellSelection" @click="mark('Free')">Mark free</button>
		<button type="button" :disabled="!view?.cellSelection" @click="mark('Busy')">Mark busy</button>
	</div>
	<div class="week">
		<Table
			:rows="rows"
			:columns="columns"
			:controller="controller"
			:cell-attrs="cellAttrs"
			cell-selection
			editable
			aria-label="Your week"
			@cell-edit="(edits: readonly CellEdit<Slot>[]) => (rows = applyEdits(rows, edits))"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.week :deep([data-slot='table-cell'][data-free]) {
	color: light-dark(seagreen, #6ee7a0);
	font-weight: 600;
}
</style>
