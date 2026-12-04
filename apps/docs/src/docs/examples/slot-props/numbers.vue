<script setup lang="ts">
import { rowNumberColumn, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Expense = { id: string; item: string; jan: number; feb: number }

const columns: ColumnDef<Expense>[] = [
	rowNumberColumn(),
	{ id: 'item', header: 'Item' },
	{ id: 'jan', header: 'Jan', format: 'integer' },
	{ id: 'feb', header: 'Feb', format: 'integer' },
]

const rows: Expense[] = [
	{ id: 'e1', item: 'Rent', jan: 1800, feb: 1800 },
	{ id: 'e2', item: 'Power', jan: 210, feb: 185 },
	{ id: 'e3', item: 'Internet', jan: 60, feb: 60 },
	{ id: 'e4', item: 'Travel', jan: 430, feb: 120 },
	{ id: 'e5', item: 'Software', jan: 95, feb: 95 },
]
</script>

<template>
	<Table :rows="rows" :columns="columns" cell-selection aria-label="Expenses">
		<!-- `rowHeaderProps`: the number of the row, and a way to select its cells. -->
		<template #row-header="{ number, selectRow }">
			<button type="button" :aria-label="`Select row ${number}`" @click="selectRow($event)">
				{{ number }}
			</button>
		</template>
	</Table>
</template>

<style scoped>
:deep(td[data-selected]) {
	background: light-dark(#dbeafe, #223758);
}
</style>
