<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Item = { id: string; item: string; qty: number; note: string }

const columns: ColumnDef<Item>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'note', header: 'Note' },
]

const rows = shallowRef<Item[]>([
	{ id: 'i1', item: 'Tents', qty: 4, note: 'Two-person' },
	{ id: 'i2', item: 'Stoves', qty: 2, note: '' },
	{ id: 'i3', item: 'Lanterns', qty: 6, note: 'Spare batteries' },
])
const last = shallowRef('none yet')

function onCellEdit(edits: readonly CellEdit<Item>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}, ${edits.length} ${edits.length === 1 ? 'cell' : 'cells'}`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		history
		aria-label="Camp kit"
		@cell-edit="onCellEdit"
	/>
	<p>Last report: {{ last }}</p>
</template>
