<script setup lang="ts">
import { tableLayout, type TableApi } from '@ui-sdk-table/core'
import { Table, type ColumnDef, type TableController } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

type Order = { id: string; customer: string; total: number }

const CUSTOMERS = ['Ada', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn', 'Gil', 'Hana']
const orders: Order[] = Array.from({ length: 500 }, (_, i) => ({
	id: `o${i + 1}`,
	customer: CUSTOMERS[i % CUSTOMERS.length] ?? '',
	total: 20 + ((i * 37) % 180),
}))

const columns: ColumnDef<Order>[] = [
	{ id: 'id', header: 'Order' },
	{ id: 'customer', header: 'Customer' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const grid = useTemplateRef<{ api: TableController }>('grid')
const planned = ref('')
let stop = () => {}
onMounted(() => {
	// At run time the exposed api is the api of the primitive, which `tableLayout` takes.
	const api = grid.value?.api as unknown as TableApi
	const read = () => {
		const body = tableLayout(api).body
		const rows = body.filter((row) => row.kind === 'row').length
		const spacers = body.flatMap((row) => (row.kind === 'spacer' ? [`${row.size}px`] : []))
		planned.value = `${rows} of 500 rows in the plan, spacers: ${spacers.join(', ') || 'none'}`
	}
	read()
	stop = api.subscribe(read)
})
onBeforeUnmount(() => stop())
</script>

<template>
	<div class="frame">
		<Table
			ref="grid"
			:rows="orders"
			:columns="columns"
			:row-height="32"
			row-window
			aria-label="Orders"
		/>
	</div>
	<p data-testid="planned">{{ planned }}</p>
</template>

<style scoped>
.frame {
	block-size: 240px;
	overflow: auto;
}
:deep([data-slot='table-spacer']) {
	block-size: var(--table-spacer-size);
}
</style>
