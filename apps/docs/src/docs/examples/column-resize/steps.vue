<script setup lang="ts">
import {
	Table,
	type ColumnDef,
	type ColumnWidths,
	type TableChangeDetails,
	type TableCommitDetails,
} from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Item = { id: string; item: string; shelf: string; count: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'item', header: 'Item', width: 160 },
	{ id: 'shelf', header: 'Shelf', width: 100 },
	{ id: 'count', header: 'Count', width: 90, format: 'integer' },
]

const items: Item[] = [
	{ id: 'i1', item: 'Copper wire', shelf: 'A3', count: 40 },
	{ id: 'i2', item: 'Wood screws', shelf: 'B1', count: 1200 },
	{ id: 'i3', item: 'Hinges', shelf: 'B4', count: 85 },
]

const steps = ref(0)
const log = ref<string[]>([])
const say = (line: string) => (log.value = [line, ...log.value].slice(0, 4))

// A drag reports each step: count them, and log every other change.
function changed(_value: ColumnWidths, details: TableChangeDetails) {
	if (details.reason === 'drag') steps.value++
	else say(`change: ${details.reason}`)
}
// One commit at the end of a drag, and one after each key.
function committed(value: ColumnWidths, details: TableCommitDetails) {
	say(`commit: Item ${value.item}, ${details.reason}`)
}
</script>

<template>
	<div class="frame">
		<Table
			:rows="items"
			:columns="columns"
			resizable
			aria-label="Stock room"
			@column-widths-change="changed"
			@column-widths-commit="committed"
		/>
	</div>
	<p data-testid="steps">Steps of a drag so far: {{ steps }}</p>
	<ol aria-label="Changes of the widths" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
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
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 6.4em;
}
</style>
