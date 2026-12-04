<script setup lang="ts">
import { Table, useEditDraft, type CellAttrsContext, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Grade = { id: string; student: string; math: number; science: number; art: number }

const columns: ColumnDef<Grade>[] = [
	{ id: 'student', header: 'Student', editable: false },
	{ id: 'math', header: 'Math', format: 'integer', numberKeyboard: true },
	{ id: 'science', header: 'Science', format: 'integer', numberKeyboard: true },
	{ id: 'art', header: 'Art', format: 'integer', numberKeyboard: true },
]

const rows = shallowRef<Grade[]>([
	{ id: 'ada', student: 'Ada', math: 78, science: 85, art: 92 },
	{ id: 'kofi', student: 'Kofi', math: 88, science: 71, art: 64 },
	{ id: 'maya', student: 'Maya', math: 95, science: 90, art: 81 },
	{ id: 'tomas', student: 'Tomas', math: 62, science: 77, art: 88 },
])
const draft = useEditDraft(rows)

// `changed` compares with your rows: a cell set back to its first value loses the mark.
const cellAttrs = (context: CellAttrsContext<Grade>) =>
	context.kind === 'cell' && draft.changed(context.node.id, context.column.id)
		? { class: 'changed' }
		: undefined
</script>

<template>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		:cell-attrs="cellAttrs"
		entry
		aria-label="Grades"
		@cell-edit="draft.onCellEdit"
	/>
	<p class="count">{{ draft.count.value }} changed</p>
</template>

<style scoped>
:deep(td.changed) {
	background: light-dark(#fef9c3, #453817);
	box-shadow: inset 3px 0 0 #ca8a04;
}
.count {
	font-variant-numeric: tabular-nums;
}
</style>
