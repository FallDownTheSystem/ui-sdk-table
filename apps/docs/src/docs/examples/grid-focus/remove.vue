<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Guest = { id: string; name: string; table: number }

const columns: ColumnDef<Guest>[] = [
	{ id: 'name', header: 'Guest' },
	{ id: 'table', header: 'Table', format: 'integer' },
	{ id: 'remove', header: 'Remove', searchable: false },
]

const guests = shallowRef<Guest[]>([
	{ id: 'g1', name: 'Ada', table: 1 },
	{ id: 'g2', name: 'Ben', table: 1 },
	{ id: 'g3', name: 'Cleo', table: 2 },
	{ id: 'g4', name: 'Dev', table: 2 },
	{ id: 'g5', name: 'Eli', table: 3 },
])

const remove = (id: string) => (guests.value = guests.value.filter((guest) => guest.id !== id))
</script>

<template>
	<Table :rows="guests" :columns="columns" aria-label="Guest list">
		<template #col-remove="{ row }">
			<button type="button" @click="remove(row.id)">Remove {{ row.name }}</button>
		</template>
	</Table>
</template>
