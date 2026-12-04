<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Stop = {
	id: string
	stop: string
	t1: string
	t2: string
	t3: string
	t4: string
	t5: string
	zone: string
}

const trip = (id: string, header: string): ColumnDef<Stop> => ({ id, header, width: 80 })
const columns: ColumnDef<Stop>[] = [
	{ id: 'stop', header: 'Stop', width: 150 },
	trip('t1', '06:10'),
	trip('t2', '06:40'),
	trip('t3', '07:10'),
	trip('t4', '07:40'),
	trip('t5', '08:10'),
	{ id: 'zone', header: 'Zone', width: 70 },
]

const stops: Stop[] = [
	{
		id: 's1',
		stop: 'Harbour',
		t1: '06:10',
		t2: '06:40',
		t3: '07:10',
		t4: '07:40',
		t5: '08:10',
		zone: 'A',
	},
	{
		id: 's2',
		stop: 'Market Square',
		t1: '06:16',
		t2: '06:46',
		t3: '07:16',
		t4: '07:46',
		t5: '08:16',
		zone: 'A',
	},
	{
		id: 's3',
		stop: 'University',
		t1: '06:24',
		t2: '06:54',
		t3: '07:24',
		t4: '07:54',
		t5: '08:24',
		zone: 'B',
	},
	{
		id: 's4',
		stop: 'Hospital',
		t1: '06:31',
		t2: '07:01',
		t3: '07:31',
		t4: '08:01',
		t5: '08:31',
		zone: 'B',
	},
	{
		id: 's5',
		stop: 'Airport',
		t1: '06:45',
		t2: '07:15',
		t3: '07:45',
		t4: '08:15',
		t5: '08:45',
		zone: 'C',
	},
]
</script>

<template>
	<div class="pins">
		<Table
			:rows="stops"
			:columns="columns"
			:default-column-pinning="{ start: ['stop'], end: ['zone'] }"
			aria-label="Bus 14 timetable"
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
/* A shadow at each edge while columns scroll under it. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: 6px 0 6px -4px rgb(0 0 0 / 0.35);
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: -6px 0 6px -4px rgb(0 0 0 / 0.35);
}
/* A cell that takes focus stops beside the pinned columns, not under them. */
.pins :deep([data-slot='table-cell']) {
	scroll-margin-inline: var(--table-pin-start-size, 0) var(--table-pin-end-size, 0);
}
</style>
