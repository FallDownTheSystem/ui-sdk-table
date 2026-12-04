<script setup lang="ts">
import { Table, type ColumnDef, type SortRule } from '@ui-sdk-table/vue'
import { shallowRef, watch } from 'vue'

type Order = { id: string; number: number; customer: string; total: number }

// A server in this file: 500 orders, sent 25 at a time after the cursor, after a short wait.
const CUSTOMERS = ['Ada', 'Tomas', 'Maya', 'Leo', 'Ines', 'Kofi']
const ORDERS: Order[] = Array.from({ length: 500 }, (_, index) => ({
	id: `o${index + 1}`,
	number: index + 1,
	customer: CUSTOMERS[index % CUSTOMERS.length] ?? '',
	total: 20 + ((index * 53) % 480),
}))

function fetchOrders(sort: readonly SortRule[], after: number) {
	const [rule] = sort
	const sorted = rule
		? ORDERS.toSorted((a, b) => {
				const order = rule.id === 'total' ? a.total - b.total : a.number - b.number
				return rule.desc ? -order : order
			})
		: ORDERS
	return new Promise<{ rows: Order[]; more: boolean }>((resolve) =>
		setTimeout(
			() => resolve({ rows: sorted.slice(after, after + 25), more: after + 25 < sorted.length }),
			300,
		),
	)
}

const columns: ColumnDef<Order>[] = [
	{ id: 'number', header: 'Order', sortable: true, format: 'integer' },
	{ id: 'customer', header: 'Customer' },
	{ id: 'total', header: 'Total', sortable: true, format: 'integer' },
]

const sort = shallowRef<readonly SortRule[]>([])
const rows = shallowRef<Order[]>([])
const hasMore = shallowRef(true)
const loading = shallowRef(false)
let request = 0

// The cursor is the count of rows that the app holds. A newer request drops the answer of an older one.
async function load(restart: boolean) {
	const mine = ++request
	loading.value = true
	const after = restart ? 0 : rows.value.length
	const answer = await fetchOrders(sort.value, after)
	if (mine !== request) return
	rows.value = restart ? answer.rows : [...rows.value, ...answer.rows]
	hasMore.value = answer.more
	loading.value = false
}

// A new sort starts the list again. The first rows are asked for by the table.
watch(sort, () => load(true))
</script>

<template>
	<div class="frame">
		<Table
			v-model:sort="sort"
			:rows="rows"
			:columns="columns"
			:has-more="hasMore"
			:loading="loading"
			manual-sort
			sticky-header
			aria-label="Orders, loaded as you scroll"
			@load-more="load(false)"
		/>
	</div>
	<p role="status">
		{{ loading ? 'Loading' : `${rows.length} orders${hasMore ? ', more below' : ', all of them'}` }}
	</p>
</template>

<style scoped>
.frame {
	block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	inset-block-start: 0;
	background: light-dark(#fff, #1a1a19);
}
</style>
