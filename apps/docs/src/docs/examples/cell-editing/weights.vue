<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Parcel = { id: string; to: string; grams: number }

// `parse` turns the text into a value. An error it throws is the reason the person reads.
function grams(text: string): number {
	const match = /^\s*(\d+(?:\.\d+)?)\s*(kg|g)?\s*$/i.exec(text)
	if (!match) throw new Error('Write a weight such as 800 g or 1.2 kg.')
	const amount = Number(match[1])
	return Math.round(match[2]?.toLowerCase() === 'kg' ? amount * 1000 : amount)
}

// The schema checks the value that `parse` made. Any Standard Schema works.
const upTo30kg: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			typeof value === 'number' && value > 0 && value <= 30000
				? { value }
				: { issues: [{ message: 'A parcel weighs more than 0 g and 30 kg at most.' }] },
	},
}

const columns: ColumnDef<Parcel>[] = [
	{ id: 'to', header: 'Ship to', editable: false },
	{ id: 'grams', header: 'Weight (g)', format: 'integer', parse: grams, schema: upTo30kg },
]

const rows = shallowRef<Parcel[]>([
	{ id: 'a', to: 'Ada, Lisbon', grams: 850 },
	{ id: 'b', to: 'Kofi, Accra', grams: 2400 },
	{ id: 'c', to: 'Maya, Toronto', grams: 120 },
	{ id: 'd', to: 'Leo, Lyon', grams: 5100 },
])
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		locale="en-US"
		aria-label="Parcels"
		@cell-edit="(edits: readonly CellEdit<Parcel>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
</style>
