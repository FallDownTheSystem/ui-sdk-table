<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	Table,
	useEditDraft,
	type CellAttrsContext,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Shelf = { id: string; item: string; expected: number; counted: number | null }

// Only Counted takes input, so Tab walks down that column, row by row.
const columns: ColumnDef<Shelf>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'expected', header: 'Expected', format: 'integer', editable: false },
	{ id: 'counted', header: 'Counted', format: 'integer', numberKeyboard: true },
	{
		id: 'gap',
		header: 'Gap',
		format: 'integer',
		editable: false,
		value: (row) => (row.counted === null ? null : row.counted - row.expected),
	},
]

const rows = shallowRef<Shelf[]>([
	{ id: 'a1', item: 'Copy paper, box', expected: 40, counted: null },
	{ id: 'a2', item: 'Toner, black', expected: 12, counted: null },
	{ id: 'a3', item: 'Staples, 5000', expected: 25, counted: null },
	{ id: 'a4', item: 'Whiteboard pens', expected: 60, counted: null },
	{ id: 'a5', item: 'Sticky notes', expected: 80, counted: null },
])
const draft = useEditDraft(rows)
const last = shallowRef('Count the shelf, then submit.')

function submit() {
	const edits = draft.save()
	rows.value = applyEdits(rows.value, edits)
	last.value = `Submitted ${edits.length} ${edits.length === 1 ? 'count' : 'counts'}.`
}

const cellAttrs = (context: CellAttrsContext<Shelf>) =>
	context.kind === 'cell' && context.column.id === 'gap' && Number(context.value) < 0
		? { class: 'short' }
		: undefined
</script>

<template>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		:cell-attrs="cellAttrs"
		entry
		aria-label="Stock count"
		@cell-edit="draft.onCellEdit"
	/>
	<div class="actions">
		<Button :disabled="draft.count.value === 0" @click="submit"
			>Submit {{ draft.count.value }}</Button
		>
		<span role="status">{{ last }}</span>
	</div>
</template>

<style scoped>
:deep([data-entry] td[data-editable]) {
	background: light-dark(#f8fafc, #262625);
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}
:deep(td.short) {
	color: light-dark(#b91c1c, #ec7a72);
	font-weight: 600;
}
.actions {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-block-start: 8px;
}
</style>
