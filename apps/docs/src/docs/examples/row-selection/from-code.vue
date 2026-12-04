<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Invoice = { id: string; customer: string; amount: number; state: string }

const invoices: Invoice[] = [
	{ id: 'i1', customer: 'Northway', amount: 480, state: 'Paid' },
	{ id: 'i2', customer: 'Sola', amount: 1250, state: 'Late' },
	{ id: 'i3', customer: 'Arc', amount: 90, state: 'Open' },
	{ id: 'i4', customer: 'Brightside', amount: 615, state: 'Late' },
	{ id: 'i5', customer: 'Fernhill', amount: 330, state: 'Paid' },
]

const columns: ColumnDef<Invoice>[] = [
	{ id: 'customer', header: 'Customer' },
	{ id: 'amount', header: 'Amount', format: 'integer' },
	{ id: 'state', header: 'State' },
]

const controller = createTableController()
const view = useTableView(controller)
const late = invoices.filter((invoice) => invoice.state === 'Late').map((invoice) => invoice.id)
const paid = invoices.filter((invoice) => invoice.state === 'Paid').map((invoice) => invoice.id)
</script>

<template>
	<div role="toolbar" aria-label="Select" class="buttons">
		<button type="button" @click="controller.selectRows(late)">Add the late ones</button>
		<button type="button" @click="controller.deselectRows(paid)">Drop the paid ones</button>
		<button type="button" @click="controller.select('i3')">Only Arc</button>
		<button type="button" @click="controller.selectAll()">All</button>
		<button type="button" @click="controller.clearSelection()">None</button>
	</div>
	<Table
		:rows="invoices"
		:columns="columns"
		:controller="controller"
		selection="multiple"
		aria-label="Invoices"
	/>
	<p data-testid="selected">Selected: {{ view?.selected.join(', ') || 'none' }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
</style>
