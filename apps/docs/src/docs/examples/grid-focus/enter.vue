<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Order = { id: string; customer: string; amount: number; note: string }

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer', sortable: true },
	{ id: 'amount', header: 'Amount', sortable: true, format: 'integer' },
]

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', amount: 480, note: 'Paid by card.' },
	{ id: 'o2', customer: 'Sola', amount: 1250, note: 'Ten days late. Send a reminder today.' },
	{ id: 'o3', customer: 'Arc', amount: 90, note: 'Waits for the signed contract.' },
	{ id: 'o4', customer: 'Brightside', amount: 615, note: 'Ships on Monday.' },
]

const hasDetail = () => true
</script>

<template>
	<Table :rows="orders" :columns="columns" :has-detail="hasDetail" aria-label="Orders">
		<template #col-customer="{ text, expanded, toggleExpanded }">
			<!-- The button is for the pointer; Enter on the Amount cell does the same. -->
			<button
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Note of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">{{ row.note }}</template>
	</Table>
</template>
