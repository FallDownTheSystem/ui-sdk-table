<script setup lang="ts">
import { tableLayout, type TableApi, type TableLayout } from '@ui-sdk-table/core'
import { Table, type ColumnDef, type TableController } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

type Sale = { id: string; region: string; rep: string; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', amount: 9100 },
]

const columns: ColumnDef<Sale>[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

const grid = useTemplateRef<{ api: TableController }>('grid')
const layout = shallowRef<TableLayout>()
let api: TableApi | undefined
let stop = () => {}
onMounted(() => {
	// At run time the exposed api is the api of the primitive, which `tableLayout` takes.
	api = grid.value?.api as unknown as TableApi
	layout.value = tableLayout(api)
	stop = api.subscribe(() => (layout.value = tableLayout(api!)))
})
onBeforeUnmount(() => stop())
</script>

<template>
	<Table
		ref="grid"
		:rows="sales"
		:columns="columns"
		:group-by="['region']"
		:default-expanded="['group/region=North', 'group/region=South']"
		:default-column-visibility="{ region: false }"
		locale="en-US"
		aria-label="Sales by region"
	/>
	<button type="button" @click="api?.collapseAll()">Close all</button>
	<ol v-if="layout" data-testid="plan">
		<li
			v-for="row in [...layout.head, ...layout.body, ...(layout.foot ? [layout.foot] : [])]"
			:key="row.kind + row.key"
		>
			<code>{{ row.kind }}</code> {{ row.key
			}}<template v-if="'index' in row">, index {{ row.index }}</template>
		</li>
	</ol>
</template>
