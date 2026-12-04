<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import {
	callerAttrs,
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Room = { id: string; name: string; seats: number }

const rooms: Room[] = [
	{ id: 'r1', name: 'Atlas', seats: 12 },
	{ id: 'r2', name: 'Birch', seats: 4 },
	{ id: 'r3', name: 'Cedar', seats: 8 },
	{ id: 'r4', name: 'Dune', seats: 20 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Room' },
	{ id: 'seats', header: 'Seats' },
]

// Attributes that a theme of your app hands every cell: one of them is the table's.
const theme = { class: 'cell', 'data-theme': 'calm', tabindex: '0' }
const cellAttrs = callerAttrs(theme)

const handle = usePrimitive(table, () => ({ rows: rooms, columns }))
const api = handle.api
const Root = defineComponent({
	inheritAttrs: false,
	setup: () => usePart(handle, 'root', undefined, undefined, 'table'),
})
const snapshot = structureSnapshot(handle.instance)
const structure = shallowRef(snapshot())
onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
const layout = computed(() => {
	void structure.value
	return tableLayout(api)
})
</script>

<template>
	<Root aria-label="Meeting rooms">
		<TableHead>
			<TableHeaderRow
				v-for="row in layout.head"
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
			<template v-for="row in layout.body" :key="row.key">
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<!-- The answer of the theme goes through `callerAttrs` first, so `tabindex` stays the table's. -->
					<TableCell
						v-for="cell in row.cells"
						v-bind="cellAttrs"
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
	<p data-testid="kept">Kept: {{ Object.keys(cellAttrs ?? {}).join(', ') }}</p>
</template>

<style scoped>
:deep(td.cell[data-theme='calm']) {
	color: light-dark(#1e3a8a, #a5b4fc);
}
</style>
