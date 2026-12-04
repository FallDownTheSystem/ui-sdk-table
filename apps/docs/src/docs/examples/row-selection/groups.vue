<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Item = { id: string; aisle: string; name: string; qty: number }

const items: Item[] = [
	{ id: 'a1', aisle: 'Fruit', name: 'Apples', qty: 6 },
	{ id: 'a2', aisle: 'Fruit', name: 'Pears', qty: 4 },
	{ id: 'a3', aisle: 'Fruit', name: 'Lemons', qty: 2 },
	{ id: 'b1', aisle: 'Bakery', name: 'Rye bread', qty: 1 },
	{ id: 'b2', aisle: 'Bakery', name: 'Rolls', qty: 8 },
	{ id: 'c1', aisle: 'Dairy', name: 'Milk', qty: 2 },
	{ id: 'c2', aisle: 'Dairy', name: 'Butter', qty: 1 },
]

const columns: ColumnDef<Item>[] = [
	{ id: 'aisle', header: 'Aisle' },
	{ id: 'name', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
]

const groupBy = ['aisle']
const open = ['group/aisle=Fruit', 'group/aisle=Bakery', 'group/aisle=Dairy']
const selected = shallowRef<string[]>([])
</script>

<template>
	<Table
		v-model:selected="selected"
		:rows="items"
		:columns="columns"
		:group-by="groupBy"
		:default-expanded="open"
		:default-column-visibility="{ aisle: false }"
		selection="multiple"
		aria-label="Shopping list"
	/>
	<p data-testid="basket">In the basket: {{ selected.length }} of {{ items.length }}</p>
</template>

<style scoped>
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, seagreen 18%, Canvas);
}
</style>
