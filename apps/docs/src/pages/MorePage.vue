<script setup lang="ts">
import {
	createTableController,
	Table,
	type ColumnDef,
	type FilterState,
	type SortRule,
} from '@ui-sdk-table/vue'
import { shallowRef, watch } from 'vue'
import type { Person } from '../benchmark/data'
import { requestPeople } from '../server/fake-server'

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team', sortable: true },
	{ id: 'country', header: 'Country', sortable: true },
	{ id: 'score', header: 'Score', sortable: true, format: 'decimal' },
]

const query = new URLSearchParams(location.search)
// The time that the stand-in server takes for an answer, and how many rows it sends at once.
const delay = Number(query.get('delay') ?? 150)
const batch = Number(query.get('batch') ?? 50)
// With `plain`, every loaded row is in the page; else the row window renders the rows near the frame.
const windowed = !query.has('plain')
// With `frame=page`, the page scrolls the rows, not a frame of their own.
const ownFrame = query.get('frame') !== 'page'

const controller = createTableController()
const sort = shallowRef<readonly SortRule[]>([])
const filter = shallowRef<FilterState>({})
const rows = shallowRef<Person[]>([])
const hasMore = shallowRef(true)
const loading = shallowRef(false)
const requests = shallowRef(0)

// The cursor is the count of rows that the owner holds. An answer that comes
// after a newer request is dropped: a load for the old sort never reaches the new list.
let latest = 0
async function load(restart: boolean) {
	const request = ++latest
	requests.value++
	loading.value = true
	const from = restart ? 0 : rows.value.length
	const answer = await requestPeople(
		{
			sort: sort.value,
			filter: filter.value,
			page: { page: Math.floor(from / batch) + 1, pageSize: batch },
		},
		delay,
	)
	if (request !== latest) return
	rows.value = restart ? answer.rows : [...rows.value, ...answer.rows]
	hasMore.value = from + answer.rows.length < answer.total
	loading.value = false
}

// A new sort or search starts the list again. The first rows of all are asked for by the table.
watch([sort, filter], () => load(true))

function search(event: Event) {
	controller.setSearch((event.target as HTMLInputElement).value)
}
</script>

<template>
	<h1>Load more on scroll</h1>
	<p>
		A stand-in server holds 10,000 people and sends {{ batch }} at a time after the last one the
		table has. The table asks for more when the end of its rows comes near.
	</p>
	<div class="toolbar">
		<label>
			Search
			<input type="search" :value="filter.search ?? ''" @input="search" />
		</label>
		<output data-testid="requests">{{ requests }} requests</output>
		<output data-testid="loaded">{{ rows.length }} rows</output>
		<output data-testid="status">{{ loading ? 'Loading' : hasMore ? 'More' : 'All' }}</output>
	</div>
	<div :class="ownFrame ? 'scroller tall' : undefined" data-testid="scroller">
		<Table
			v-model:sort="sort"
			v-model:filter="filter"
			:rows="rows"
			:columns="columns"
			:controller="controller"
			:loading="loading"
			:has-more="hasMore"
			:row-window="windowed"
			:row-height="36"
			manual-sort
			manual-filter
			sticky-header
			aria-label="People"
			@load-more="load(false)"
		>
			<template #empty>No person matches.</template>
		</Table>
	</div>
</template>
