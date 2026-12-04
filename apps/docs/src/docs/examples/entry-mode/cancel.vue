<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { applyEdits, Table, useEditDraft, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Fare = { id: string; route: string; adult: number; child: number }

const columns: ColumnDef<Fare>[] = [
	{ id: 'route', header: 'Route', editable: false },
	{ id: 'adult', header: 'Adult', format: 'decimal', numberKeyboard: true },
	{ id: 'child', header: 'Child', format: 'decimal', numberKeyboard: true },
]

const rows = shallowRef<Fare[]>([
	{ id: 'r1', route: 'Lisbon to Porto', adult: 24.5, child: 12 },
	{ id: 'r2', route: 'Lyon to Geneva', adult: 31, child: 15.5 },
	{ id: 'r3', route: 'Accra to Kumasi', adult: 18, child: 9 },
])
const draft = useEditDraft(rows)
const saved = shallowRef<CellEdit<Fare>[]>([])

function save() {
	// One edit for each cell that differs from your rows, against your rows.
	const edits = draft.save()
	rows.value = applyEdits(rows.value, edits)
	saved.value = edits
}
</script>

<template>
	<div class="actions">
		<Button @click="save">Save</Button>
		<Button @click="draft.cancel()">Cancel</Button>
	</div>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		entry
		locale="en-US"
		aria-label="Fares"
		@cell-edit="draft.onCellEdit"
	/>
	<ul aria-label="Last save" class="log">
		<li v-for="edit in saved" :key="`${edit.rowId}/${edit.columnId}`">
			{{ edit.row.route }}, {{ edit.column.header }}: {{ edit.previous }} to {{ edit.value }}
		</li>
		<li v-if="saved.length === 0">Nothing saved yet.</li>
	</ul>
</template>

<style scoped>
.actions {
	display: flex;
	gap: 8px;
	margin-block-end: 8px;
}
.log {
	margin: 8px 0 0;
	padding-inline-start: 1.25rem;
	font-size: 13px;
}
</style>
