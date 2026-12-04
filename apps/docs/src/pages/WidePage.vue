<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Station = { id: string; name: string; region: string; readings: number[] }

const DAYS = 200
const REGIONS = ['North', 'South', 'East', 'West']
const CITIES = ['Lagos', 'Lima', 'Oslo', 'Pune', 'Quito', 'Turin', 'Hanoi', 'Accra']

/** A reading of a station on a day: the same number on every load, so a test can name it. */
const reading = (station: number, day: number) => ((station * 7 + day * 13) % 400) / 10

const stations: Station[] = Array.from({ length: 2000 }, (_item, index) => ({
	id: `s${index}`,
	name: `${CITIES[index % CITIES.length]} ${index}`,
	region: REGIONS[index % REGIONS.length] ?? 'North',
	readings: Array.from({ length: DAYS }, (_day, day) => reading(index, day + 1)),
}))

const query = new URLSearchParams(location.search)
// With `pin`, the name sticks to the start edge and the total to the end edge.
const pin = query.has('pin')
// With `months`, the days stand under header groups of 30 days each.
const months = query.has('months')
// With `group`, the stations stand in groups by region, with a total for each day.
const group = query.has('group')
// With `rtl`, the page runs from right to left.
const rtl = query.has('rtl')
// With `early`, the first three days stand under one header group, which a checkbox hides.
const early = query.has('early')

// With `off`, the page starts with every column rendered, to compare.
const windowed = shallowRef(!query.has('off'))

const day = (number: number): ColumnDef<Station> => ({
	id: `d${number}`,
	header: `Day ${number}`,
	value: (station) => station.readings[number - 1],
	format: 'decimal',
	aggregate: group ? 'sum' : undefined,
})

const days = Array.from({ length: DAYS }, (_item, index) => day(index + 1))
const firstDays = days.slice(0, 3).map((column) => column.id)
const columnVisibility = shallowRef<Record<string, boolean>>({})
function showEarly(event: Event) {
	const shown = (event.target as HTMLInputElement).checked
	columnVisibility.value = Object.fromEntries(firstDays.map((id) => [id, shown]))
}
const columns: ColumnDef<Station>[] = [
	{ id: 'name', header: 'Station', width: 160 },
	...(group ? [{ id: 'region', header: 'Region', width: 100 }] : []),
	...(months
		? Array.from({ length: Math.ceil(DAYS / 30) }, (_item, month) => ({
				id: `month${month + 1}`,
				header: `Month ${month + 1}`,
				columns: days.slice(month * 30, month * 30 + 30),
			}))
		: early
			? [{ id: 'early', header: 'Early days', columns: days.slice(0, 3) }, ...days.slice(3)]
			: days),
	{
		id: 'total',
		header: 'Total',
		width: 110,
		value: (station) => station.readings.reduce((sum, value) => sum + value, 0),
		format: 'decimal',
	},
]

const columnPinning = pin ? { start: ['name'], end: ['total'] } : undefined
const groupBy = computed(() => (group ? ['region'] : []))
</script>

<template>
	<div :dir="rtl ? 'rtl' : undefined">
		<h1>Column window</h1>
		<p>
			2,000 stations and {{ DAYS }} days of readings. Only the columns near the scroll frame are in
			the page, and only the rows near it.
		</p>
		<div class="toolbar">
			<label><input v-model="windowed" type="checkbox" /> Column window</label>
			<label v-if="early"><input type="checkbox" checked @change="showEarly" /> Early days</label>
		</div>
		<div class="scroller tall" data-testid="scroller">
			<Table
				:rows="stations"
				:columns="columns"
				:column-window="windowed"
				:default-column-pinning="columnPinning"
				:column-visibility="columnVisibility"
				:default-group-by="groupBy"
				row-window
				:row-height="36"
				sticky-header
				cell-selection
				reorderable
				resizable
				aria-label="Readings"
			/>
		</div>
	</div>
</template>
