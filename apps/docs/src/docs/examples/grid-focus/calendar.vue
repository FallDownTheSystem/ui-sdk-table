<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
type Week = { id: string } & Partial<Record<(typeof days)[number], number>>

const columns: ColumnDef<Week>[] = days.map((day) => ({
	id: day,
	header: day.charAt(0).toUpperCase() + day.slice(1),
}))

// December 2026 starts on a Tuesday.
const weeks: Week[] = [
	{ id: 'w1', tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 },
	{ id: 'w2', mon: 7, tue: 8, wed: 9, thu: 10, fri: 11, sat: 12, sun: 13 },
	{ id: 'w3', mon: 14, tue: 15, wed: 16, thu: 17, fri: 18, sat: 19, sun: 20 },
	{ id: 'w4', mon: 21, tue: 22, wed: 23, thu: 24, fri: 25, sat: 26, sun: 27 },
	{ id: 'w5', mon: 28, tue: 29, wed: 30, thu: 31 },
]

const plans: Record<number, string> = {
	3: 'Dentist at 09:00',
	10: 'Quarter review',
	17: 'Team lunch',
	24: 'Office closes at noon',
	31: 'Year-end party',
}

const controller = createTableController()
const view = useTableView(controller)

const day = computed(() => {
	const cell = view.value?.activeCell
	if (!cell) return undefined
	const week = weeks.find((row) => row.id === cell.rowId)
	return week?.[cell.columnId as (typeof days)[number]]
})
</script>

<template>
	<Table :rows="weeks" :columns="columns" :controller="controller" aria-label="December 2026" />
	<p data-testid="plans">
		<template v-if="day">{{ day }} December: {{ plans[day] ?? 'Nothing planned.' }}</template>
		<template v-else>Pick a day.</template>
	</p>
</template>

<style scoped>
:deep([data-slot='table-cell']) {
	text-align: center;
	min-inline-size: 2.5em;
}
:deep([data-slot='table-cell'][data-active]) {
	background: royalblue;
	color: white;
}
</style>
