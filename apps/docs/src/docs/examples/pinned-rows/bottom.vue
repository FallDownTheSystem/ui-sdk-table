<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Source = { id: string; name: string; visits: number }

const sources: Source[] = [
	{ id: 'search', name: 'Search', visits: 5120 },
	{ id: 'social', name: 'Social', visits: 2310 },
	{ id: 'mail', name: 'Newsletter', visits: 1870 },
	{ id: 'ads', name: 'Ads', visits: 960 },
	{ id: 'direct', name: 'Direct', visits: 3400 },
	{ id: 'other', name: 'Other', visits: 410 },
]

const columns: ColumnDef<Source>[] = [
	{ id: 'name', header: 'Source', sortable: true },
	{ id: 'visits', header: 'Visits', sortable: true, format: 'integer' },
]
</script>

<template>
	<!-- Other is no source of its own: it stays at the bottom, whatever the sort. -->
	<Table
		:rows="sources"
		:columns="columns"
		:default-row-pinning="{ bottom: ['other'] }"
		locale="en-US"
		aria-label="Visits by source"
	/>
</template>

<style scoped>
:deep(tr[data-pinned='bottom'] > *) {
	border-block-start: 2px solid light-dark(#a1a1aa, #52525b);
	font-style: italic;
}
</style>
