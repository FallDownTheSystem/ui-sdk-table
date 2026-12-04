<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Table, type ColumnDef, type ColumnWidths } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Ticket = { id: string; key: string; title: string; owner: string; points: number }

const columns: ColumnDef<Ticket>[] = [
	{ id: 'key', header: 'Key', width: 80 },
	{ id: 'title', header: 'Title', width: 180 },
	{ id: 'owner', header: 'Owner', width: 100 },
	{ id: 'points', header: 'Points', width: 80, format: 'integer' },
]

const tickets: Ticket[] = [
	{ id: 't1', key: 'WEB-212', title: 'Dark mode for the settings page', owner: 'Priya', points: 5 },
	{ id: 't2', key: 'WEB-218', title: 'Export invoices as CSV', owner: 'Jonas', points: 3 },
	{ id: 't3', key: 'API-77', title: 'Rate limit the search endpoint', owner: 'Amara', points: 8 },
	{ id: 't4', key: 'WEB-225', title: 'Fix the date picker on Safari', owner: 'Liam', points: 2 },
]

const KEY = 'docs-column-resize-saved'
// The widths of the last visit, else none: each column has its own width.
const widths = shallowRef<ColumnWidths>(JSON.parse(localStorage.getItem(KEY) ?? '{}'))
// Saves once, when a drag ends, not on every step.
const save = (value: ColumnWidths) => localStorage.setItem(KEY, JSON.stringify(value))
function forget() {
	localStorage.removeItem(KEY)
	widths.value = {}
}
</script>

<template>
	<div>
		<Button @click="forget">Forget my widths</Button>
	</div>
	<div class="frame">
		<Table
			v-model:column-widths="widths"
			:rows="tickets"
			:columns="columns"
			resizable
			aria-label="Sprint tickets"
			@column-widths-commit="save"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
