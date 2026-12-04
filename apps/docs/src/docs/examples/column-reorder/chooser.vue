<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

type Home = {
	id: string
	street: string
	rooms: number
	size: number
	price: number
	built: number
}

const columns: ColumnDef<Home>[] = [
	{ id: 'street', header: 'Street' },
	{ id: 'rooms', header: 'Rooms', format: 'integer' },
	{ id: 'size', header: 'Size, m²', format: 'integer' },
	{ id: 'price', header: 'Price', format: 'integer' },
	{ id: 'built', header: 'Built' },
]

const homes: Home[] = [
	{ id: 'h1', street: 'Elm Row 4', rooms: 3, size: 82, price: 315000, built: 1964 },
	{ id: 'h2', street: 'Quay Lane 19', rooms: 2, size: 58, price: 249000, built: 2011 },
	{ id: 'h3', street: 'Mill Street 7', rooms: 5, size: 140, price: 560000, built: 1932 },
]

const controller = createTableController()
const view = useTableView(controller)
// The panel lists the columns in the order the table shows them.
const shown = computed(() => view.value?.visibleColumns ?? [])
</script>

<template>
	<ol aria-label="Columns" class="chooser">
		<li v-for="(column, index) in shown" :key="column.id">
			<span>{{ column.header }}</span>
			<Button
				:disabled="index === 0"
				:aria-label="`Move ${column.header} up`"
				@click="controller.moveColumn(column.id, index - 1)"
				>↑</Button
			>
			<Button
				:disabled="index === shown.length - 1"
				:aria-label="`Move ${column.header} down`"
				@click="controller.moveColumn(column.id, index + 1)"
				>↓</Button
			>
		</li>
	</ol>
	<div class="moves">
		<Table
			:rows="homes"
			:columns="columns"
			:controller="controller"
			reorderable
			aria-label="Homes for sale"
		/>
	</div>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
.chooser {
	display: flex;
	flex-wrap: wrap;
	gap: 4px 16px;
	margin: 0 0 8px;
	padding: 0;
	list-style: none;
}
.chooser li {
	display: flex;
	align-items: center;
	gap: 4px;
}
</style>
