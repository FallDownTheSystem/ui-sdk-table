<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import {
	footProps,
	groupProps,
	groupTotalProps,
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableFoot,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TablePlainRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Sale = { id: string; region: string; rep: string; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', amount: 9100 },
	{ id: 's5', region: 'South', rep: 'Nina Sato', amount: 2200 },
]

const columns: ColumnDef[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

const handle = usePrimitive(table, () => ({
	rows: sales,
	columns,
	groupBy: ['region'],
	defaultExpanded: ['group/region=North', 'group/region=South'],
	defaultColumnVisibility: { region: false },
	locale: 'en-US',
}))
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
	<Root aria-label="Sales by region">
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
				<TableRow v-if="row.kind === 'group'" :value="row.value" :index="row.index">
					<template v-for="cell in row.cells" :key="cell.key">
						<!-- The label spans the columns before the first total. -->
						<TableCell
							v-if="cell.kind === 'group-label'"
							:value="cell.value"
							:row="cell.row"
							:col="cell.col"
							:colspan="cell.colspan"
						>
							<button type="button" @click="api.toggleExpanded(row.flat.id, $event)">
								{{ row.flat.expanded ? '▾' : '▸' }} {{ groupProps(api, row, cell).text }}
							</button>
						</TableCell>
						<TableCell v-else :value="cell.value" :row="cell.row" :col="cell.col">
							{{ groupTotalProps(api, row, cell).text }}
						</TableCell>
					</template>
				</TableRow>
				<TableRow v-else-if="row.kind === 'row'" :value="row.value" :index="row.index">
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
		<TableFoot v-if="layout.foot">
			<TablePlainRow :index="layout.foot.index" footer>
				<TableCell
					v-for="cell in layout.foot.cells"
					:key="cell.key"
					:value="cell.value"
					:row="cell.row"
					:col="cell.col"
				>
					{{ footProps(api, cell).text }}
				</TableCell>
			</TablePlainRow>
		</TableFoot>
	</Root>
</template>

<style scoped>
:deep(tr[data-kind='group']) {
	background: light-dark(#f4f4f5, #262625);
	font-weight: 600;
}
</style>
