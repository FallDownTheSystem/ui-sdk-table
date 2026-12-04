<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import {
	cellProps,
	structureSnapshot,
	table,
	tableLayout,
	type BodyLayoutCell,
	type ColumnDef,
	type DataLayoutRow,
	type PartState,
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

type Pick = { id: string; item: string; qty: number }

const picks: Pick[] = [
	{ id: 'p1', item: 'Desk lamp', qty: 2 },
	{ id: 'p2', item: 'Office chair', qty: 1 },
	{ id: 'p3', item: 'Monitor arm', qty: 4 },
	{ id: 'p4', item: 'Cable tray', qty: 6 },
	{ id: 'p5', item: 'Footrest', qty: 3 },
]

const columns: ColumnDef[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'status', header: 'Status', value: () => '' },
]

const handle = usePrimitive(table, () => ({ rows: picks, columns, selection: 'multiple' as const }))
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
const rows = computed(() =>
	layout.value.body.filter((row): row is DataLayoutRow => row.kind === 'row'),
)

// The states come from the slots of the parts, so a new selection renders the row and no other.
const slot = (
	row: DataLayoutRow,
	cell: BodyLayoutCell,
	rowState: PartState,
	cellState: PartState,
) => cellProps(api, row, cell, rowState, cellState)
</script>

<template>
	<Root aria-label="Picking list">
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
			<TableRow
				v-for="row in rows"
				:key="row.key"
				v-slot="{ state: rowState }"
				:value="row.value"
				:index="row.index"
			>
				<TableCell
					v-for="cell in row.cells"
					:key="cell.key"
					v-slot="{ state: cellState }"
					:value="cell.value"
					:row="cell.row"
					:col="cell.col"
				>
					<label v-if="cell.column.id === 'status'">
						<input
							type="checkbox"
							:checked="slot(row, cell, rowState, cellState).selected"
							@change="slot(row, cell, rowState, cellState).toggleSelected()"
						/>
						{{ slot(row, cell, rowState, cellState).selected ? 'Picked' : 'Waiting' }}
					</label>
					<template v-else>{{ slot(row, cell, rowState, cellState).text }}</template>
				</TableCell>
			</TableRow>
		</TableBody>
	</Root>
</template>

<style scoped>
/* The checkbox and its word sit on one line, centered on each other. */
label {
	display: inline-flex;
	align-items: center;
	gap: 6px;
}
:deep(tr[data-selected]) {
	background: light-dark(#e8f5e9, #1a3a2a);
}
</style>
