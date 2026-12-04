<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef, type ColumnPinning } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Week = {
	id: string
	name: string
	team: string
	mon: number
	tue: number
	wed: number
	thu: number
	fri: number
	total: number
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', width: 110 },
	{ id: 'team', header: 'Team', width: 110 },
	{ id: 'mon', header: 'Mon', width: 80, format: 'decimal' },
	{ id: 'tue', header: 'Tue', width: 80, format: 'decimal' },
	{ id: 'wed', header: 'Wed', width: 80, format: 'decimal' },
	{ id: 'thu', header: 'Thu', width: 80, format: 'decimal' },
	{ id: 'fri', header: 'Fri', width: 80, format: 'decimal' },
	{ id: 'total', header: 'Total', width: 90, format: 'decimal' },
]

const weeks: Week[] = [
	{ id: 'w1', name: 'Ada', team: 'Design', mon: 7.5, tue: 8, wed: 6, thu: 8, fri: 5, total: 34.5 },
	{ id: 'w2', name: 'Ben', team: 'Support', mon: 8, tue: 7.5, wed: 8, thu: 8, fri: 6.5, total: 38 },
	{
		id: 'w3',
		name: 'Cleo',
		team: 'Platform',
		mon: 6,
		tue: 6,
		wed: 7.5,
		thu: 8,
		fri: 8,
		total: 35.5,
	},
	{ id: 'w4', name: 'Dev', team: 'Platform', mon: 8, tue: 8, wed: 8, thu: 4, fri: 0, total: 28 },
]

const controller = createTableController()
const pinning = shallowRef<ColumnPinning>({})
const pinned = (id: string) =>
	!!(pinning.value.start?.includes(id) || pinning.value.end?.includes(id))
</script>

<template>
	<div>
		<Button @click="controller.pinColumn('name', pinned('name') ? null : 'start')">
			{{ pinned('name') ? 'Free' : 'Pin' }} the name
		</Button>
		<Button @click="controller.pinColumn('total', pinned('total') ? null : 'end')">
			{{ pinned('total') ? 'Free' : 'Pin' }} the total
		</Button>
	</div>
	<div class="pins">
		<Table
			v-model:column-pinning="pinning"
			:rows="weeks"
			:columns="columns"
			:controller="controller"
			aria-label="Hours by day"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
</style>
