<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Flight = { id: string; flight: string; to: string; gate: string; time: string }

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight', width: 90 },
	{ id: 'to', header: 'To', width: 140 },
	{ id: 'gate', header: 'Gate', width: 70 },
	{ id: 'time', header: 'Time', width: 80 },
]

const flights: Flight[] = [
	{ id: 'f1', flight: 'LX 318', to: 'London City', gate: 'A4', time: '09:15' },
	{ id: 'f2', flight: 'OS 562', to: 'Vienna', gate: 'B12', time: '09:40' },
	{ id: 'f3', flight: 'SK 610', to: 'Copenhagen', gate: 'A9', time: '10:05' },
]

const controller = createTableController()
</script>

<template>
	<div>
		<Button @click="controller.setColumnWidth('to', 260)">Wide destination</Button>
		<Button @click="controller.setColumnWidth('to', null)">Destination as defined</Button>
		<Button @click="controller.resetColumnWidths()">Reset the widths</Button>
	</div>
	<div class="frame">
		<Table
			:rows="flights"
			:columns="columns"
			:controller="controller"
			resizable
			aria-label="Departures"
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
