<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

const rows: Week[] = [
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Select" class="buttons">
		<button
			type="button"
			@click="
				controller.selectCells({ rowId: 'w2', columnId: 'mon' }, { rowId: 'w2', columnId: 'wed' })
			"
		>
			Ben's week
		</button>
		<button type="button" @click="controller.selectCellColumns('tue')">Tuesday</button>
		<button type="button" @click="controller.selectCellRows('w1', 'w2')">Ada and Ben</button>
		<button type="button" @click="controller.selectAllCells()">Everything</button>
		<button type="button" @click="controller.clearCellSelection()">Clear</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		aria-label="Hours of the week"
	/>
	<p>
		<template
			v-if="view?.cellSelection && view.cellSelection.rows * view.cellSelection.columns === 1"
		>
			Only the active cell, {{ view.cellSelection.from.rowId }}.{{
				view.cellSelection.from.columnId
			}}
		</template>
		<template v-else-if="view?.cellSelection">
			{{ view.cellSelection.from.rowId }}.{{ view.cellSelection.from.columnId }} to
			{{ view.cellSelection.to.rowId }}.{{ view.cellSelection.to.columnId }}:
			{{ view.cellSelection.rows }} × {{ view.cellSelection.columns }}
		</template>
		<template v-else>No cell is selected.</template>
	</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
</style>
