<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Request = { id: string; title: string; author: string; state: string; summary: string }

const requests = shallowRef<Request[]>([
	{
		id: 'pr-41',
		title: 'Faster search',
		author: 'Raf',
		state: 'Open',
		summary: 'The search waits for a pause in typing, so a long list does not filter on each key.',
	},
	{
		id: 'pr-42',
		title: 'Dark theme',
		author: 'Pia',
		state: 'Open',
		summary: 'Adds a dark theme that follows the setting of the system.',
	},
	{
		id: 'pr-43',
		title: 'Fix the date format',
		author: 'Sun',
		state: 'Open',
		summary: 'Dates of the export used the locale of the machine. They now follow the table.',
	},
])

const columns: ColumnDef<Request>[] = [
	{ id: 'title', header: 'Change' },
	{ id: 'author', header: 'Author' },
	{ id: 'state', header: 'State' },
]

const hasDetail = () => true
const expanded = shallowRef<readonly string[]>(['pr-41'])
// A new row object for the changed request: the table never changes a row itself.
const approve = (id: string, close: () => void) => {
	requests.value = requests.value.map((request) =>
		request.id === id ? { ...request, state: 'Approved' } : request,
	)
	close()
}
</script>

<template>
	<Table
		v-model:expanded="expanded"
		:rows="requests"
		:columns="columns"
		:has-detail="hasDetail"
		aria-label="Changes to review"
	>
		<template #col-title="{ text, expanded: open, toggleExpanded }">
			<button
				type="button"
				:aria-expanded="open"
				:aria-label="`Review ${text}`"
				@click="toggleExpanded"
			>
				{{ open ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row, toggleExpanded }">
			<p class="summary">{{ row.summary }}</p>
			<button
				type="button"
				:disabled="row.state === 'Approved'"
				@click="approve(row.id, () => toggleExpanded())"
			>
				Approve {{ row.title }}
			</button>
		</template>
	</Table>
</template>

<style scoped>
.summary {
	margin: 0 0 8px;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#f4f4f5, #262625);
}
</style>
