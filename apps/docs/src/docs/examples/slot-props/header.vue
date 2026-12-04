<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{
		id: 'days',
		header: 'Days',
		columns: [
			{ id: 'mon', header: 'Mon', format: 'decimal', sortable: true },
			{ id: 'tue', header: 'Tue', format: 'decimal', sortable: true },
			{ id: 'wed', header: 'Wed', format: 'decimal', sortable: true },
		],
	},
]

const rows: Week[] = [
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
]

const message = ref('')
// `selectColumn` throws for a header group, which holds no cells.
const select = (selectColumn: (event?: Event) => void, event: Event) => {
	try {
		selectColumn(event)
		message.value = ''
	} catch (error) {
		message.value = (error as Error).message
	}
}
</script>

<template>
	<Table :rows="rows" :columns="columns" cell-selection aria-label="Hours by day">
		<template #header="{ label, leaf, sort, toggleSort, selectColumn }">
			<button v-if="leaf" type="button" @click="toggleSort($event)">
				{{ label }} {{ sort === 'asc' ? '↑' : sort === 'desc' ? '↓' : '' }}
			</button>
			<template v-else>{{ label }}</template>
			<button type="button" :aria-label="`Select ${label}`" @click="select(selectColumn, $event)">
				▾
			</button>
		</template>
	</Table>
	<p data-testid="message">{{ message }}</p>
</template>

<style scoped>
:deep(td[data-selected]) {
	background: light-dark(#dbeafe, #223758);
}
</style>
