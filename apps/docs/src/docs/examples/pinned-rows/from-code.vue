<script setup lang="ts">
import { createTableController, Table, type ColumnDef, type RowPinning } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type City = { id: string; name: string; temp: number }

const cities: City[] = [
	{ id: 'oslo', name: 'Oslo', temp: -3 },
	{ id: 'rome', name: 'Rome', temp: 14 },
	{ id: 'cairo', name: 'Cairo', temp: 24 },
	{ id: 'lima', name: 'Lima', temp: 22 },
	{ id: 'seoul', name: 'Seoul', temp: 4 },
]

const columns: ColumnDef<City>[] = [
	{ id: 'name', header: 'City', sortable: true },
	{
		id: 'temp',
		header: 'Temperature',
		sortable: true,
		format: 'integer',
		formatOptions: { suffix: ' °C' },
	},
]

const controller = createTableController()
const pinning = shallowRef<RowPinning>({})
const chosen = shallowRef('rome')
</script>

<template>
	<div role="toolbar" aria-label="Pin a city" class="buttons">
		<select v-model="chosen" aria-label="City">
			<option v-for="city in cities" :key="city.id" :value="city.id">{{ city.name }}</option>
		</select>
		<button type="button" @click="controller.pinRow(chosen, 'top')">Pin to top</button>
		<button type="button" @click="controller.pinRow(chosen, 'bottom')">Pin to bottom</button>
		<button type="button" @click="controller.pinRow(chosen, null)">Free</button>
	</div>
	<Table
		v-model:row-pinning="pinning"
		:rows="cities"
		:columns="columns"
		:controller="controller"
		aria-label="Weather of cities"
	/>
	<p>
		<code>rowPinning</code>: top {{ pinning.top?.join(', ') || 'none' }}, bottom
		{{ pinning.bottom?.join(', ') || 'none' }}
	</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
:deep(tr[data-pinned] > *) {
	background: light-dark(#fef9c3, #453817);
}
</style>
