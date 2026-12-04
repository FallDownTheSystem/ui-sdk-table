<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type City = { id: string; name: string; highs: number[] }

const DAYS = 365
const NAMES = ['Helsinki', 'Oslo', 'Stockholm', 'Tallinn']
const start = Date.UTC(2026, 0, 1)
const dayName = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })

// A warm summer and a cold winter, a little apart for each city, the same on every load.
const cities: City[] = NAMES.map((name, index) => ({
	id: name.toLowerCase(),
	name,
	highs: Array.from({ length: DAYS }, (_day, day) =>
		Math.round(
			8 -
				index -
				14 * Math.cos(((day - 15) / DAYS) * 2 * Math.PI) +
				((day * 7 + index * 3) % 5) -
				2,
		),
	),
}))

const columns: ColumnDef<City>[] = [
	{ id: 'name', header: 'City', width: 110 },
	...Array.from({ length: DAYS }, (_item, day): ColumnDef<City> => ({
		id: `day${day + 1}`,
		header: dayName.format(start + day * 86_400_000),
		width: 72,
		value: (city) => city.highs[day],
		format: 'integer',
	})),
]
</script>

<template>
	<div class="demo">
		<div class="sink-frame scrolls">
			<Table
				:rows="cities"
				:columns="columns"
				:default-column-pinning="{ start: ['name'] }"
				column-window
				aria-label="The highest temperature of each day of 2026"
			/>
		</div>
	</div>
</template>
