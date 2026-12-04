<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
type Region = { id: string; region: string; sales: number[] }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', width: 120 },
	...months.map((month, index): ColumnDef<Region> => ({
		id: month.toLowerCase(),
		header: month,
		width: 70,
		format: 'integer',
		aggregate: 'sum',
		value: (row) => row.sales[index],
	})),
	{
		id: 'year',
		header: 'Year',
		width: 90,
		format: 'integer',
		aggregate: 'sum',
		value: (row) => row.sales.reduce((sum, value) => sum + value, 0),
	},
]

const regions: Region[] = [
	{ id: 'r1', region: 'North', sales: [42, 38, 51, 47, 55, 60, 58, 49, 53, 61, 66, 80] },
	{ id: 'r2', region: 'South', sales: [35, 33, 40, 44, 48, 52, 57, 55, 46, 42, 45, 59] },
	{ id: 'r3', region: 'East', sales: [28, 30, 29, 34, 37, 39, 41, 40, 36, 38, 43, 51] },
	{ id: 'r4', region: 'West', sales: [50, 47, 55, 58, 62, 64, 70, 68, 59, 57, 63, 77] },
]
</script>

<template>
	<!-- The region and the year stay in view, in the rows and in the footer. -->
	<div class="pins">
		<Table
			:rows="regions"
			:columns="columns"
			:default-column-pinning="{ start: ['region'], end: ['year'] }"
			aria-label="Sales by month"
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
