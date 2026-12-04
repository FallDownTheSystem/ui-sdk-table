<script setup lang="ts">
import { Input, InputGroup, InputClear } from '@ui-sdk/vue/input'
import { createRowModel } from '@ui-sdk-table/core'
import { computed, ref } from 'vue'
import { createOrders, createPeople } from '../sink/data'
import SinkIcon from '../sink/parts/SinkIcon.vue'
import SinkPages from '../sink/parts/SinkPages.vue'
import SinkSegment from '../sink/parts/SinkSegment.vue'

const props = defineProps<{ search: boolean }>()
const query = ref('')
const page = ref(1)
const size = ref<'5' | '10'>('5')
const sizes = [
	{ value: '5', label: '5 rows' },
	{ value: '10', label: '10 rows' },
] as const
const price = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' })
const rows: Record<string, string>[] = props.search
	? createPeople(5).map(({ id, name, team, country }) => ({ id, name, team, country }))
	: createOrders(50).map(({ id, customer, total }) => ({
			id,
			customer,
			total: price.format(total),
		}))
const columns = props.search
	? [
			{ id: 'name', header: 'Name' },
			{ id: 'team', header: 'Team' },
			{ id: 'country', header: 'Country' },
		]
	: [
			{ id: 'id', header: 'Order' },
			{ id: 'customer', header: 'Customer' },
			{ id: 'total', header: 'Total' },
		]
const model = createRowModel({
	rows: () => rows,
	columns: () => columns,
	filter: () => ({ search: query.value }),
	page: () => ({ page: page.value, pageSize: Number(size.value) }),
})
const visible = computed(() => model.paged().flatMap((node) => (node.kind === 'row' ? [node] : [])))
</script>
<template>
	<div class="demo">
		<template v-if="search">
			<InputGroup
				><SinkIcon name="search" /><Input
					v-model="query"
					type="search"
					aria-label="Search people"
					placeholder="Name, team or country" /><InputClear aria-label="Clear the search"
					><SinkIcon name="x" /></InputClear
			></InputGroup>
			<p class="demo-note" role="status">
				{{ visible.length }} {{ visible.length === 1 ? 'person' : 'people' }} found
			</p>
		</template>
		<div class="sink-frame">
			<table data-slot="table" :aria-label="search ? 'People directory' : 'Orders by page'">
				<thead>
					<tr>
						<th v-for="col in columns" :key="col.id" scope="col">{{ col.header }}</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="node in visible" :key="node.id">
						<td v-for="col in columns" :key="col.id">{{ node.row[col.id] }}</td>
					</tr>
					<tr v-if="!visible.length">
						<td :colspan="columns.length">No matches. Try another name, team or country.</td>
					</tr>
				</tbody>
			</table>
		</div>
		<template v-if="!search">
			<SinkSegment
				label="Rows on a page"
				:items="sizes"
				:model-value="size"
				@update:model-value="
					(value) => {
						size = value
						page = 1
					}
				"
			/>
			<div class="demo-bar">
				<p class="demo-note" role="status">Page {{ page }} of {{ model.pageCount() }}</p>
				<SinkPages
					label="Pages of the orders"
					:page="page"
					:page-count="model.pageCount()"
					@change="page = $event"
				/>
			</div>
		</template>
	</div>
</template>
