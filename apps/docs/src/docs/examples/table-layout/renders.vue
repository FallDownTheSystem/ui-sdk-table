<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Book = { id: string; title: string; year: number }

const books: Book[] = [
	{ id: 'b1', title: 'Middlemarch', year: 1871 },
	{ id: 'b2', title: 'Beloved', year: 1987 },
	{ id: 'b3', title: 'Dune', year: 1965 },
	{ id: 'b4', title: 'Emma', year: 1815 },
	{ id: 'b5', title: 'Kindred', year: 1979 },
]

const columns: ColumnDef[] = [
	{ id: 'title', header: 'Title' },
	{ id: 'year', header: 'Year' },
]

const handle = usePrimitive(table, () => ({ rows: books, columns }))
const api = handle.api
const Root = defineComponent({
	inheritAttrs: false,
	setup: () => usePart(handle, 'root', undefined, undefined, 'table'),
})

const snapshot = structureSnapshot(handle.instance)
const structure = shallowRef(snapshot())
onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
// Counts each plan: a focus move gives the same snapshot and makes none.
let plans = 0
const plan = computed(() => {
	void structure.value
	return { layout: tableLayout(api), count: ++plans }
})
</script>

<template>
	<Root aria-label="Books">
		<TableHead>
			<TableHeaderRow
				v-for="row in plan.layout.head"
				:key="row.key"
				:value="row.value"
				:index="row.index"
			>
				<TableHeaderCell
					v-for="cell in row.cells"
					:key="cell.key"
					:value="cell.value"
					:row="cell.row"
					:col="cell.col"
					header
				>
					{{ cell.column.header }}
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<template v-for="row in plan.layout.body" :key="row.key">
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<TableCell
						v-for="cell in row.cells"
						:key="cell.key"
						:value="cell.value"
						:row="cell.row"
						:col="cell.col"
					>
						{{ api.text(row.node.row, cell.column, row.flat.id) }}
					</TableCell>
				</TableRow>
			</template>
		</TableBody>
	</Root>
	<button type="button" @click="api.sortBy('title')">Sort by name</button>
	<p data-testid="plans">Plans made: {{ plan.count }}</p>
</template>

<style scoped>
:deep([data-active]) {
	outline: 2px solid royalblue;
}
</style>
