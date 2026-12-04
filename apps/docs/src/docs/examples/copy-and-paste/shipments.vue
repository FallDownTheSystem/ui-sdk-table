<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

const rows = shallowRef<Region[]>([
	{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
	{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
	{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
	{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
	{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
])
const last = shallowRef('Nothing pasted yet.')

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

// A paste is one report with the reason `paste`, whatever its size.
function onCellEdit(edits: readonly CellEdit<Region>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.length} cells`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		aria-label="Shipments by week"
		@cell-edit="onCellEdit"
	/>
	<label class="sheet">
		Rows from a spreadsheet
		<textarea readonly rows="2" :value="sheetText" />
	</label>
	<p>Last report: {{ last }}</p>
</template>

<style scoped>
.sheet {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.sheet textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	tab-size: 8;
	inline-size: 14em;
	resize: none;
}
</style>
