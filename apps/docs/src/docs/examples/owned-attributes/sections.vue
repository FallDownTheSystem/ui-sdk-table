<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Line = { id: string; item: string; amount: number }

const lines: Line[] = [
	{ id: 'l1', item: 'Design', amount: 1200 },
	{ id: 'l2', item: 'Development', amount: 4800 },
	{ id: 'l3', item: 'Hosting', amount: 240 },
	{ id: 'l4', item: 'Support', amount: 600 },
]

const columns: ColumnDef<Line>[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

// `role` is the table's and is dropped. The classes pass.
const sectionAttrs = {
	head: { class: 'head' },
	body: { class: 'body', role: 'presentation' },
	foot: { class: 'foot' },
}
</script>

<template>
	<Table
		:rows="lines"
		:columns="columns"
		:section-attrs="sectionAttrs"
		locale="en-US"
		aria-label="Quote"
	/>
</template>

<style scoped>
:deep(thead.head) {
	background: #1e293b;
}
/* The header cells, not only the section: a cell's own color would win over one it inherits. */
:deep(thead.head th) {
	color: white;
}
:deep(tbody.body tr:nth-child(even)) {
	background: light-dark(#f1f5f9, #262625);
}
:deep(tfoot.foot) {
	font-weight: 700;
	border-block-start: 2px solid light-dark(#1e293b, #cbd5e1);
}
</style>
