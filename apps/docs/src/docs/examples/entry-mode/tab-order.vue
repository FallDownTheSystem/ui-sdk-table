<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Room = {
	id: string
	room: string
	width: number
	length: number
	floor: string
	laid: boolean
}

// Area is computed and cannot be edited, so Tab passes over it.
const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'width', header: 'Width (m)', format: 'decimal', numberKeyboard: true },
	{ id: 'length', header: 'Length (m)', format: 'decimal', numberKeyboard: true },
	{
		id: 'area',
		header: 'Area (m²)',
		format: 'decimal',
		value: (row) => row.width * row.length,
		editable: false,
	},
	// A floor that is laid already stays: a function of the row says no.
	{ id: 'floor', header: 'Floor', editable: (row) => !row.laid },
]

const rows = shallowRef<Room[]>([
	{ id: 'kitchen', room: 'Kitchen', width: 3.2, length: 4, floor: 'Oak', laid: false },
	{ id: 'hall', room: 'Hall', width: 1.4, length: 6.5, floor: 'Tile', laid: true },
	{ id: 'study', room: 'Study', width: 2.8, length: 3, floor: 'Carpet', laid: false },
])
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		entry
		locale="en-US"
		aria-label="Room sizes"
		@cell-edit="(edits: readonly CellEdit<Room>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
:deep([data-entry] td[data-editable]) {
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}
:deep(td:focus-visible) {
	outline: 2px solid light-dark(#2563eb, #7b93f0);
	outline-offset: -2px;
}
</style>
