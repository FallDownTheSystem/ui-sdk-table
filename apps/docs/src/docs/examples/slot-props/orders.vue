<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Order = { id: string; customer: string; total: number; items: string[] }

const orders: Order[] = [
	{ id: '1041', customer: 'Leo Martin', total: 84, items: ['Desk lamp', 'Bulb'] },
	{ id: '1042', customer: 'Ada Okafor', total: 249, items: ['Office chair'] },
	{ id: '1043', customer: 'Tomas Novak', total: 37, items: ['Cable tray', 'Clips', 'Ties'] },
	{ id: '1044', customer: 'Maya Chen', total: 120, items: ['Monitor arm'] },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'id', header: 'Order' },
	{ id: 'customer', header: 'Customer' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const hasDetail = () => true
</script>

<template>
	<Table :rows="orders" :columns="columns" :has-detail="hasDetail" aria-label="Orders">
		<!-- `cellProps`: whether the row can open, whether it is open, and the way to open it. -->
		<template #col-id="{ text, expandable, expanded, toggleExpanded }">
			<button v-if="expandable" type="button" :aria-expanded="expanded" @click="toggleExpanded">
				{{ expanded ? '▾' : '▸' }} {{ text }}
			</button>
		</template>
		<!-- `detailProps`: the row object, and the way to close the detail row. -->
		<template #detail="{ row, toggleExpanded }">
			{{ row.items.join(', ') }}
			<button type="button" @click="toggleExpanded">Close</button>
		</template>
	</Table>
</template>
