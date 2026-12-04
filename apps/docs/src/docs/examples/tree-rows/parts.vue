<script setup lang="ts">
import { Table, type ColumnDef, type DataRow } from '@ui-sdk-table/vue'

type Part = { code: string; name: string; count: number; price: number; parts?: Part[] }

// The same screw sits in two assemblies, so its code alone is no id: the id adds the parent.
const screw = { code: 'S-4', name: 'Screw M4', count: 8, price: 0.05 }
const bike: Part[] = [
	{
		code: 'F-1',
		name: 'Frame',
		count: 1,
		price: 180,
		parts: [{ code: 'F-1a', name: 'Fork', count: 1, price: 60 }, screw],
	},
	{
		code: 'W-2',
		name: 'Wheel',
		count: 2,
		price: 45,
		parts: [
			{ code: 'W-2a', name: 'Rim', count: 1, price: 20 },
			{ code: 'W-2b', name: 'Spoke', count: 32, price: 0.4 },
			screw,
		],
	},
	{ code: 'B-3', name: 'Bell', count: 1, price: 6 },
]

const getRowId = (part: Part, _index: number, parent: DataRow<Part> | null) =>
	parent ? `${parent.id}/${part.code}` : part.code

const money = { currency: 'EUR', showUnit: true }
const getChildren = (part: Part) => part.parts

const columns: ColumnDef<Part>[] = [
	{ id: 'name', header: 'Part', sortable: true },
	{ id: 'code', header: 'Code' },
	{ id: 'count', header: 'Count', format: 'integer', sortable: true },
	{ id: 'price', header: 'Price', format: 'currency', formatOptions: money, sortable: true },
]
</script>

<template>
	<Table
		:rows="bike"
		:columns="columns"
		:get-row-id="getRowId"
		:get-children="getChildren"
		:default-expanded="['F-1', 'W-2']"
		aria-label="Parts of a bike"
	>
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Assembly ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
	</Table>
</template>

<style scoped>
/* A child row is indented by its aria-level. */
:deep(tr[aria-level='2'] > :first-child) {
	padding-inline-start: 2em;
}
</style>
