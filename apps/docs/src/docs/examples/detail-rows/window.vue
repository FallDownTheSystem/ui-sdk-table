<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Visit = { id: string; number: number; page: string; note: string }

const PAGES = ['/pricing', '/docs', '/blog', '/signup']
const visits: Visit[] = Array.from({ length: 2_000 }, (_, index) => ({
	id: `v${index + 1}`,
	number: index + 1,
	page: PAGES[index % PAGES.length] ?? '',
	note: `Came from a search, stayed ${(index % 9) + 1} minutes and left from ${PAGES[(index + 1) % PAGES.length]}.`,
}))

const columns: ColumnDef<Visit>[] = [
	{ id: 'number', header: 'Visit', format: 'integer' },
	{ id: 'page', header: 'Page' },
]

const hasDetail = () => true
const controller = createTableController()
const openAndGo = () => {
	controller.expand('v1200')
	controller.scrollToRow('v1200', 'start')
}
</script>

<template>
	<button type="button" @click="openAndGo">Open visit 1,200</button>
	<!-- With detail rows, the window measures each row: rowHeight is only where it starts. -->
	<div class="frame">
		<Table
			:rows="visits"
			:columns="columns"
			:controller="controller"
			:has-detail="hasDetail"
			:row-height="34"
			row-window
			aria-label="Visits of the site"
		>
			<template #col-number="{ text, expandable, expanded, toggleExpanded }">
				<button
					v-if="expandable"
					type="button"
					:aria-expanded="expanded"
					:aria-label="`Path of visit ${text}`"
					@click="toggleExpanded"
				>
					{{ expanded ? '▾' : '▸' }}
				</button>
				{{ text }}
			</template>
			<template #detail="{ row }">{{ row.note }}</template>
		</Table>
	</div>
</template>

<style scoped>
.frame {
	block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
	margin-block-start: 8px;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#f4f4f5, #262625);
	padding-block: 12px;
}
</style>
