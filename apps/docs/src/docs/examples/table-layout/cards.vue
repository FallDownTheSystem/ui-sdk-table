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

type Person = { id: string; name: string; role: string; city: string }

const people: Person[] = [
	{ id: 'p1', name: 'Mara Ilves', role: 'Designer', city: 'Tallinn' },
	{ id: 'p2', name: 'Jonas Berg', role: 'Engineer', city: 'Malmö' },
	{ id: 'p3', name: 'Aiko Mori', role: 'Researcher', city: 'Osaka' },
	{ id: 'p4', name: 'Lucas Ferreira', role: 'Engineer', city: 'Porto' },
	{ id: 'p5', name: 'Elena Russo', role: 'Manager', city: 'Turin' },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'role', header: 'Role', sortable: true },
	{ id: 'city', header: 'City' },
]

const handle = usePrimitive(table, () => ({ rows: people, columns }))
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
	<Root aria-label="Team" class="cards">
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
					<button
						v-if="cell.column.sortable"
						type="button"
						@click="api.toggleSort(cell.column.id, { event: $event })"
					>
						{{ cell.column.header }}
					</button>
					<template v-else>{{ cell.column.header }}</template>
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<template v-for="row in layout.body" :key="row.key">
				<!-- Each card is a row part: the grid keys move between cards. -->
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<TableCell
						v-for="cell in row.cells"
						:key="cell.key"
						:value="cell.value"
						:row="cell.row"
						:col="cell.col"
					>
						<small>{{ cell.column.header }}</small>
						{{ api.text(row.node.row, cell.column, row.flat.id) }}
					</TableCell>
				</TableRow>
			</template>
		</TableBody>
	</Root>
</template>

<style scoped>
.cards,
.cards :deep(tbody) {
	display: block;
}
.cards :deep(thead tr) {
	display: flex;
	gap: 8px;
}
.cards :deep(tbody) {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
	gap: 8px;
	margin-block-start: 8px;
}
.cards :deep(tbody tr) {
	display: grid;
	padding: 8px 12px;
	border: 1px solid light-dark(#d4d4d8, #52525b);
	border-radius: 8px;
}
.cards :deep(tbody td) {
	display: block;
}
.cards :deep(small) {
	display: block;
	color: light-dark(#71717a, #a1a1aa);
}
</style>
