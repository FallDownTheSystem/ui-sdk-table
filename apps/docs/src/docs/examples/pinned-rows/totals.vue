<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Seller = { id: string; name: string; region: string; sales: number }

const sellers: Seller[] = [
	{ id: 's1', name: 'Ana', region: 'North', sales: 120 },
	{ id: 's2', name: 'Ben', region: 'South', sales: 95 },
	{ id: 's3', name: 'Chen', region: 'North', sales: 140 },
	{ id: 's4', name: 'Dora', region: 'South', sales: 60 },
	{ id: 's5', name: 'Eli', region: 'North', sales: 80 },
]

const columns: ColumnDef<Seller>[] = [
	{ id: 'name', header: 'Seller' },
	{ id: 'region', header: 'Region' },
	{ id: 'sales', header: 'Sales', format: 'integer', aggregate: 'sum' },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Region" class="buttons">
		<button type="button" @click="controller.setSearch('North')">Only North</button>
		<button type="button" @click="controller.setSearch('')">Every region</button>
		<span>Search: {{ view?.search || 'none' }}</span>
	</div>
	<!-- Dora is pinned: she stays in view, and counts in the total only when the filter lets her through. -->
	<Table
		:rows="sellers"
		:columns="columns"
		:controller="controller"
		:default-row-pinning="{ top: ['s4'] }"
		aria-label="Sales by seller, Dora pinned"
	/>
</template>

<style scoped>
.buttons {
	display: flex;
	align-items: center;
	gap: 8px;
}
:deep(tr[data-pinned] > *) {
	background: light-dark(#fef9c3, #453817);
}
:deep(tr[data-kind='footer'] > *) {
	font-weight: 600;
}
</style>
