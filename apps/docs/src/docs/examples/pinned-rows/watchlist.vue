<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Stock = { id: string; symbol: string; name: string; change: number }

const stocks: Stock[] = [
	['ACME', 'Acme Tools', 1.2],
	['BOLT', 'Bolt Energy', -0.8],
	['CORA', 'Cora Foods', 0.4],
	['DUNE', 'Dune Travel', -2.1],
	['ELMO', 'Elmo Toys', 3.5],
	['FERN', 'Fern Garden', 0.0],
	['GALE', 'Gale Wind', 1.9],
	['HALO', 'Halo Health', -0.3],
	['IRIS', 'Iris Optics', 0.7],
].map(([symbol, name, change]) => ({
	id: String(symbol),
	symbol: String(symbol),
	name: String(name),
	change: Number(change),
}))

const columns: ColumnDef<Stock>[] = [
	{ id: 'symbol', header: 'Symbol', sortable: true },
	{ id: 'name', header: 'Company', sortable: true },
	{
		id: 'change',
		header: 'Change',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' %' },
	},
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<Table
		:rows="stocks"
		:columns="columns"
		:controller="controller"
		:default-page="{ page: 1, pageSize: 4 }"
		aria-label="Stocks, starred ones on every page"
	>
		<template #col-symbol="{ row, text, pinned }">
			<button
				type="button"
				:aria-pressed="!!pinned"
				:aria-label="`Star ${text}`"
				@click="controller.pinRow(row.id, pinned ? null : 'top')"
			>
				{{ pinned ? '★' : '☆' }}
			</button>
			{{ text }}
		</template>
	</Table>
	<div class="pages">
		<button type="button" @click="controller.previousPage()">Previous</button>
		<span>Page {{ view?.page }} of {{ view?.pageCount }}</span>
		<button type="button" @click="controller.nextPage()">Next</button>
	</div>
</template>

<style scoped>
.pages {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-block-start: 8px;
}
:deep(tr[data-pinned] > *) {
	background: light-dark(#fef9c3, #453817);
}
</style>
