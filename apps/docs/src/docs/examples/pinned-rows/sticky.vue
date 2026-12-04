<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Expense = { id: string; date: string; item: string; amount: number }

const items = ['Train', 'Hotel', 'Lunch', 'Taxi', 'Coffee', 'Museum']
const expenses: Expense[] = Array.from({ length: 12 }, (_, index) => ({
	id: `e${index + 1}`,
	date: `2026-10-${String(index + 3).padStart(2, '0')}`,
	item: items[index % items.length] ?? '',
	amount: [84, 129, 18.5, 32, 4.2, 15][index % 6] ?? 0,
}))

const columns: ColumnDef<Expense>[] = [
	{ id: 'date', header: 'Date' },
	{ id: 'item', header: 'Item' },
	{
		id: 'amount',
		header: 'Amount',
		format: 'currency',
		formatOptions: { currency: 'EUR', showUnit: true },
		aggregate: 'sum',
	},
]
</script>

<template>
	<div class="frame">
		<Table
			:rows="expenses"
			:columns="columns"
			sticky-header
			sticky-footer
			locale="en-US"
			aria-label="Expenses of a trip"
		/>
	</div>
</template>

<style scoped>
.frame {
	max-block-size: 220px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
/* The table marks the rows with data-sticky; this style makes them stick. */
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	z-index: 2;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep(tr[data-sticky='top'] > *) {
	inset-block-start: var(--table-sticky-offset, 0);
}
.frame :deep(tr[data-sticky='bottom'] > *) {
	inset-block-end: var(--table-sticky-offset, 0);
	font-weight: 600;
}
</style>
