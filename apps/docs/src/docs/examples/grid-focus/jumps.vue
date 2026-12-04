<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Stop = { id: string; time: string; street: string; parcels: number }

const columns: ColumnDef<Stop>[] = [
	{ id: 'time', header: 'Time' },
	{ id: 'street', header: 'Street' },
	{ id: 'parcels', header: 'Parcels', format: 'integer' },
]

const stops: Stop[] = [
	{ id: 's1', time: '08:10', street: 'Elm Road', parcels: 3 },
	{ id: 's2', time: '08:25', street: 'Mill Lane', parcels: 1 },
	{ id: 's3', time: '08:40', street: 'Quay Street', parcels: 5 },
	{ id: 's4', time: '08:55', street: 'Park Row', parcels: 2 },
	{ id: 's5', time: '09:15', street: 'Hill View', parcels: 4 },
	{ id: 's6', time: '09:30', street: 'Station Road', parcels: 6 },
	{ id: 's7', time: '09:50', street: 'Orchard Way', parcels: 1 },
	{ id: 's8', time: '10:05', street: 'Bridge Street', parcels: 2 },
	{ id: 's9', time: '10:20', street: 'Church Walk', parcels: 3 },
	{ id: 's10', time: '10:40', street: 'Market Square', parcels: 7 },
	{ id: 's11', time: '11:00', street: 'Long Acre', parcels: 2 },
	{ id: 's12', time: '11:20', street: 'Rose Court', parcels: 1 },
]
</script>

<template>
	<div class="frame">
		<Table :rows="stops" :columns="columns" aria-label="Delivery round" />
	</div>
</template>

<style scoped>
/* The round scrolls in its own frame; a key that moves focus out of view scrolls it along. */
.frame {
	max-block-size: 260px;
	overflow: auto;
}
.frame :deep([data-slot='table-cell'][data-active]) {
	outline: 2px solid royalblue;
	outline-offset: -2px;
}
</style>
