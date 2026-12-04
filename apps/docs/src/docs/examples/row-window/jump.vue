<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Parcel = { id: string; number: number; city: string; weight: number }

const CITIES = ['Lyon', 'Porto', 'Gent', 'Turin', 'Malmö']
const parcels: Parcel[] = Array.from({ length: 3_000 }, (_, index) => ({
	id: `p${index + 1}`,
	number: index + 1,
	city: CITIES[index % CITIES.length] ?? '',
	weight: ((index * 37) % 200) / 10,
}))

const columns: ColumnDef<Parcel>[] = [
	{ id: 'number', header: 'Parcel', format: 'integer' },
	{ id: 'city', header: 'City' },
	{ id: 'weight', header: 'Weight', format: 'decimal', formatOptions: { suffix: ' kg' } },
]

const controller = createTableController()
const target = shallowRef(1500)
const aligns = ['start', 'center', 'end', 'nearest'] as const
</script>

<template>
	<div role="toolbar" aria-label="Jump to a parcel" class="buttons">
		<label>
			Parcel
			<input v-model.number="target" type="number" min="1" max="3000" />
		</label>
		<button
			v-for="align in aligns"
			:key="align"
			type="button"
			@click="controller.scrollToRow(`p${target}`, align)"
		>
			{{ align }}
		</button>
	</div>
	<div class="frame">
		<Table
			:rows="parcels"
			:columns="columns"
			:controller="controller"
			:row-height="35"
			row-window
			sticky-header
			aria-label="Parcels of the day"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8px;
}
.buttons input {
	inline-size: 6em;
}
.frame {
	block-size: 250px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	inset-block-start: 0;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
