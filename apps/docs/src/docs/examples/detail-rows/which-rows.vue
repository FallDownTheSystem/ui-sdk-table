<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Flight = { id: string; flight: string; to: string; delay: number; reason: string }

const flights: Flight[] = [
	{ id: 'f1', flight: 'LX 318', to: 'London', delay: 0, reason: '' },
	{
		id: 'f2',
		flight: 'AF 1015',
		to: 'Paris',
		delay: 45,
		reason: 'The crew arrives late from Nice.',
	},
	{ id: 'f3', flight: 'KL 1962', to: 'Amsterdam', delay: 10, reason: 'Waiting for a gate.' },
	{ id: 'f4', flight: 'IB 3471', to: 'Madrid', delay: 0, reason: '' },
	{ id: 'f5', flight: 'SK 610', to: 'Oslo', delay: 90, reason: 'A part of an engine is replaced.' },
]

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight' },
	{ id: 'to', header: 'To' },
	{ id: 'delay', header: 'Delay', format: 'integer', formatOptions: { suffix: ' min' } },
]

// Two functions made once: the table lists its rows again only when the choice changes.
const anyDelay = (flight: Flight) => flight.delay > 0
const longDelay = (flight: Flight) => flight.delay >= 30
const hasDetail = shallowRef(anyDelay)
</script>

<template>
	<fieldset class="bar">
		<legend>Explain</legend>
		<label><input v-model="hasDetail" type="radio" :value="anyDelay" /> every delay</label>
		<label
			><input v-model="hasDetail" type="radio" :value="longDelay" /> delays of 30 min or more</label
		>
	</fieldset>
	<Table :rows="flights" :columns="columns" :has-detail="hasDetail" aria-label="Departures">
		<template #col-flight="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Reason for ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">{{ row.reason }}</template>
	</Table>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 16px;
	border: none;
	padding: 0;
	margin-block-end: 8px;
}
</style>
