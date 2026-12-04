<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Line = { item: string; amount: number }
type Invoice = { id: string; client: string; date: string; lines: Line[] }

const invoices: Invoice[] = [
	{
		id: 'INV-101',
		client: 'Bakery Vogel',
		date: '2026-11-02',
		lines: [
			{ item: 'Logo design', amount: 900 },
			{ item: 'Business cards', amount: 140 },
		],
	},
	{
		id: 'INV-102',
		client: 'Hotel Mar',
		date: '2026-11-09',
		lines: [{ item: 'Website', amount: 4200 }],
	},
	{
		id: 'INV-103',
		client: 'Studio Nine',
		date: '2026-11-21',
		lines: [
			{ item: 'Photos, one day', amount: 1200 },
			{ item: 'Editing', amount: 380 },
			{ item: 'Travel', amount: 95 },
		],
	},
]

const total = (invoice: Invoice) => invoice.lines.reduce((sum, line) => sum + line.amount, 0)
const euros = (value: number) =>
	value.toLocaleString('en-US', { style: 'currency', currency: 'EUR' })

const columns: ColumnDef<Invoice>[] = [
	{ id: 'id', header: 'Invoice' },
	{ id: 'client', header: 'Client' },
	{ id: 'date', header: 'Date' },
	{
		id: 'total',
		header: 'Total',
		value: total,
		format: 'currency',
		formatOptions: { currency: 'EUR', showUnit: true },
	},
]

// Only an invoice of more than one line has something to show.
const hasDetail = (invoice: Invoice) => invoice.lines.length > 1
</script>

<template>
	<Table
		:rows="invoices"
		:columns="columns"
		:has-detail="hasDetail"
		locale="en-US"
		aria-label="Invoices of November"
	>
		<template #col-id="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Lines of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">
			<ul class="lines">
				<li v-for="line in row.lines" :key="line.item">
					<span>{{ line.item }}</span>
					<span>{{ euros(line.amount) }}</span>
				</li>
			</ul>
		</template>
	</Table>
</template>

<style scoped>
.lines {
	max-inline-size: 320px;
	margin: 0 0 0 2em;
	padding: 0;
	list-style: none;
}
.lines li {
	display: flex;
	justify-content: space-between;
	font-variant-numeric: tabular-nums;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#fafafa, #262625);
}
</style>
