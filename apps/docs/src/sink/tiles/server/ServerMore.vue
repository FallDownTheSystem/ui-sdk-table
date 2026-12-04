<script setup lang="ts">
import { Table, type ColumnDef, type SortRule } from '@ui-sdk-table/vue'
import { shallowRef, watch } from 'vue'
import { requestPeople } from '../../../server/fake-server'
import type { Person } from '../../data'

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team', sortable: true },
	{ id: 'score', header: 'Score', sortable: true, format: 'decimal' },
]
const sort = shallowRef<readonly SortRule[]>([])
const rows = shallowRef<Person[]>([])
const hasMore = shallowRef(true)
const loading = shallowRef(false)
let latest = 0

// The cursor is the count of rows held here. An answer that a newer request overtook is dropped.
async function load(restart: boolean) {
	const request = ++latest
	loading.value = true
	const from = restart ? 0 : rows.value.length
	const answer = await requestPeople(
		{ sort: sort.value, filter: {}, page: { page: from / 20 + 1, pageSize: 20 } },
		350,
	)
	if (request !== latest) return
	rows.value = restart ? answer.rows : [...rows.value, ...answer.rows]
	hasMore.value = from + answer.rows.length < answer.total
	loading.value = false
}

watch(sort, () => load(true))
</script>

<template>
	<div class="demo">
		<div class="sink-frame scrolls">
			<Table
				v-model:sort="sort"
				:rows="rows"
				:columns="columns"
				:has-more="hasMore"
				:loading="loading"
				:row-height="31"
				row-window
				manual-sort
				sticky-header
				aria-label="People from a server, loaded as you scroll"
				@load-more="load(false)"
			/>
		</div>
		<div class="demo-bar">
			<p class="demo-note" role="status">
				{{ loading ? 'Loading' : `${rows.length.toLocaleString('en')} of 10,000 people` }}
			</p>
		</div>
	</div>
</template>
