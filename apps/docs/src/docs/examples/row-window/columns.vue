<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

type Store = { id: string; name: string; sales: number[] }

const WEEKS = 104
const stores: Store[] = ['Lisbon', 'Nairobi', 'Osaka', 'Quito', 'Tunis', 'Vienna'].map(
	(name, index) => ({
		id: name.toLowerCase(),
		name,
		sales: Array.from({ length: WEEKS }, (_, week) => 400 + ((week * 37 + index * 91) % 300)),
	}),
)

const columns: ColumnDef<Store>[] = [
	{ id: 'name', header: 'Store', width: 110 },
	...Array.from({ length: WEEKS }, (_, week): ColumnDef<Store> => ({
		id: `w${week + 1}`,
		header: `Week ${week + 1}`,
		width: 90,
		value: (store) => store.sales[week],
		format: 'integer',
	})),
]

// Count the header cells in the page, to see what the window renders.
const frame = useTemplateRef<HTMLElement>('frame')
const rendered = shallowRef(0)
const count = () => {
	rendered.value = frame.value?.querySelectorAll('thead th').length ?? 0
}
let observer: MutationObserver | undefined
onMounted(() => {
	count()
	observer = new MutationObserver(count)
	if (frame.value) observer.observe(frame.value, { childList: true, subtree: true })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
	<p class="bar">
		<span>Columns in the page: {{ rendered }} of {{ columns.length }}</span>
	</p>
	<div ref="frame" class="frame">
		<Table
			:rows="stores"
			:columns="columns"
			:default-column-pinning="{ start: ['name'] }"
			column-window
			aria-label="Sales of each week"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
/* Every column has a width, and the table is as wide as their sum. */
.frame :deep([data-slot='table']) {
	table-layout: fixed;
	inline-size: var(--table-width);
}
.frame :deep(:is([data-slot='table-col'], [data-slot='table-col-spacer'])) {
	inline-size: var(--table-column-width);
}
.frame :deep([data-slot='table-cell-spacer']) {
	padding: 0;
}
.frame :deep([data-pinned]) {
	position: sticky;
	inset-inline-start: var(--table-pin-offset);
	background: light-dark(#fff, #1a1a19);
}
</style>
