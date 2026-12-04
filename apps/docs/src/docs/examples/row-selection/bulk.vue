<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Ticket = { id: string; title: string; reporter: string; state: 'Open' | 'Closed' }

const tickets = shallowRef<Ticket[]>([
	{ id: 't1', title: 'Login page is slow', reporter: 'Ada', state: 'Open' },
	{ id: 't2', title: 'Typo in the footer', reporter: 'Ben', state: 'Open' },
	{ id: 't3', title: 'Export misses dates', reporter: 'Cleo', state: 'Open' },
	{ id: 't4', title: 'Dark mode flickers', reporter: 'Dev', state: 'Closed' },
	{ id: 't5', title: 'Search ignores accents', reporter: 'Eli', state: 'Open' },
])

const columns: ColumnDef<Ticket>[] = [
	{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
	{ id: 'title', header: 'Title' },
	{ id: 'reporter', header: 'Reporter' },
	{ id: 'state', header: 'State' },
]

const controller = createTableController()
const view = useTableView(controller)
const selected = shallowRef<string[]>([])
const count = computed(() => selected.value.length)

function close() {
	const ids = new Set(selected.value)
	tickets.value = tickets.value.map((t): Ticket => (ids.has(t.id) ? { ...t, state: 'Closed' } : t))
	controller.clearSelection()
}
function remove() {
	const ids = new Set(selected.value)
	tickets.value = tickets.value.filter((t) => !ids.has(t.id))
	controller.clearSelection()
}
</script>

<template>
	<div v-if="count" role="toolbar" aria-label="Selected tickets" class="bar">
		<span>{{ count }} selected</span>
		<button type="button" @click="close">Close</button>
		<button type="button" @click="remove">Delete</button>
		<button type="button" @click="controller.clearSelection()">Cancel</button>
	</div>
	<p v-else class="bar">{{ view?.dataRowCount ?? 0 }} tickets</p>
	<Table
		v-model:selected="selected"
		:rows="tickets"
		:columns="columns"
		:controller="controller"
		selection="multiple"
		aria-label="Tickets"
	>
		<template #col-pick="{ row, selected: on, toggleSelected }">
			<input
				type="checkbox"
				:checked="on"
				:aria-label="`Pick ${row.title}`"
				@change="toggleSelected()"
			/>
		</template>
	</Table>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 8px;
	align-items: center;
	min-block-size: 2.2em;
	margin: 0 0 8px;
}
</style>
