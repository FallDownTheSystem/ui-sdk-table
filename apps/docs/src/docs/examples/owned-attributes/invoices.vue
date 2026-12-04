<script setup lang="ts">
import {
	Table,
	type CellAttrsContext,
	type ColumnDef,
	type RowAttrsContext,
} from '@ui-sdk-table/vue'

type Invoice = { id: string; client: string; due: string; amount: number; paid: boolean }

const today = '2026-12-03'

const invoices: Invoice[] = [
	{ id: 'INV-201', client: 'Northwind', due: '2026-11-20', amount: 1450, paid: true },
	{ id: 'INV-202', client: 'Contoso', due: '2026-11-28', amount: 980, paid: false },
	{ id: 'INV-203', client: 'Fabrikam', due: '2026-12-15', amount: 2300, paid: false },
	{ id: 'INV-204', client: 'Tailspin', due: '2026-11-30', amount: 640, paid: false },
	{ id: 'INV-205', client: 'Litware', due: '2026-12-20', amount: 1120, paid: false },
]

const columns: ColumnDef<Invoice>[] = [
	{ id: 'id', header: 'Invoice' },
	{ id: 'client', header: 'Client' },
	{ id: 'due', header: 'Due' },
	{ id: 'amount', header: 'Amount', format: 'integer' },
]

const overdue = (invoice: Invoice) => !invoice.paid && invoice.due < today

// The row gets a mark of the app; the due date gets a name that a screen reader reads.
const rowAttrs = (context: RowAttrsContext<Invoice>) =>
	context.kind === 'row' && overdue(context.row) ? { 'data-overdue': '' } : undefined
const cellAttrs = (context: CellAttrsContext<Invoice>) =>
	context.kind === 'cell' && context.column.id === 'due' && overdue(context.row)
		? { 'aria-label': `${context.row.due}, overdue` }
		: undefined
</script>

<template>
	<Table
		:rows="invoices"
		:columns="columns"
		:row-attrs="rowAttrs"
		:cell-attrs="cellAttrs"
		aria-label="Open invoices"
	/>
</template>

<style scoped>
:deep(tr[data-overdue]) {
	background: light-dark(#fee2e2, #4c2527);
}
:deep(tr[data-overdue] td:first-child::before) {
	content: '⚠ ';
}
</style>
