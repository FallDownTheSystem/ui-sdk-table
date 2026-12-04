<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Photo = { id: string; name: string; size: string; shared: boolean }

const photos: Photo[] = [
	{ id: 'p1', name: 'Harbour at dawn', size: '4.2 MB', shared: false },
	{ id: 'p2', name: 'Market stalls', size: '3.8 MB', shared: false },
	{ id: 'p3', name: 'Ferry deck', size: '5.1 MB', shared: true },
	{ id: 'p4', name: 'Lighthouse', size: '2.9 MB', shared: false },
	{ id: 'p5', name: 'Fish supper', size: '3.3 MB', shared: false },
	{ id: 'p6', name: 'Cliff path', size: '4.7 MB', shared: false },
]

const columns: ColumnDef<Photo>[] = [
	{ id: 'name', header: 'Photo' },
	{ id: 'size', header: 'Size' },
]

// A shared photo is already out; it cannot be picked again.
const canSelect = (photo: Photo) => !photo.shared
const selected = shallowRef<string[]>([])
</script>

<template>
	<Table
		v-model:selected="selected"
		:rows="photos"
		:columns="columns"
		:can-select="canSelect"
		selection="multiple"
		aria-label="Photos"
	/>
	<p data-testid="picked">Picked: {{ selected.join(', ') || 'none' }}</p>
</template>

<style scoped>
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
/* A row that cannot be selected has no aria-selected at all. */
:deep([data-slot='table-body'] [data-slot='table-row']:not([aria-selected])) {
	color: GrayText;
}
</style>
