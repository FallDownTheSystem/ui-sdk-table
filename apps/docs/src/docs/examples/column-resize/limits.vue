<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Payment = { id: string; payee: string; date: string; amount: number; status: string }

const columns: ColumnDef<Payment>[] = [
	// Never narrower than 120 and never wider than 260 pixels.
	{ id: 'payee', header: 'Payee', width: 180, minWidth: 120, maxWidth: 260 },
	{ id: 'date', header: 'Date', width: 120, format: 'date' },
	{ id: 'amount', header: 'Amount', width: 110, minWidth: 90, format: 'decimal' },
	// This column keeps its width: it has no handle.
	{ id: 'status', header: 'Status', width: 90, resizable: false },
]

const payments: Payment[] = [
	{ id: 'p1', payee: 'Northwind Energy', date: '2026-11-03', amount: 182.4, status: 'Paid' },
	{ id: 'p2', payee: 'City Water', date: '2026-11-08', amount: 41.75, status: 'Paid' },
	{ id: 'p3', payee: 'Fibre Net', date: '2026-11-15', amount: 39.99, status: 'Due' },
	{ id: 'p4', payee: 'Harbour Insurance', date: '2026-11-21', amount: 96, status: 'Due' },
]
</script>

<template>
	<div class="frame">
		<!-- A column without minWidth stops at columnMinWidth. -->
		<Table
			:rows="payments"
			:columns="columns"
			:column-min-width="70"
			resizable
			locale="en-GB"
			aria-label="Payments"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
