<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Place = { id: string; name: string; people: number; children?: Place[] }

const places: Place[] = [
	{
		id: 'eu',
		name: 'Europe',
		people: 140,
		children: [
			{
				id: 'eu/de',
				name: 'Germany',
				people: 90,
				children: [
					{ id: 'eu/de/ber', name: 'Berlin', people: 60 },
					{ id: 'eu/de/muc', name: 'Munich', people: 30 },
				],
			},
			{ id: 'eu/pt', name: 'Portugal', people: 50 },
		],
	},
	{
		id: 'as',
		name: 'Asia',
		people: 45,
		children: [{ id: 'as/jp', name: 'Japan', people: 45 }],
	},
]

const getChildren = (place: Place) => place.children

const columns: ColumnDef<Place>[] = [
	{ id: 'name', header: 'Office' },
	{ id: 'people', header: 'People', format: 'integer' },
]

const controller = createTableController()
const open = shallowRef<readonly string[]>([])
// A child row shows only when every row above it is open.
const showGermany = () => {
	controller.expand('eu')
	controller.expand('eu/de')
}
</script>

<template>
	<div role="toolbar" aria-label="Open offices" class="buttons">
		<button type="button" @click="showGermany">Show Germany</button>
		<button type="button" @click="controller.toggleExpanded('as')">Toggle Asia</button>
		<button type="button" @click="controller.collapse('eu')">Close Europe</button>
	</div>
	<Table
		v-model:expanded="open"
		:rows="places"
		:columns="columns"
		:controller="controller"
		:get-children="getChildren"
		aria-label="Offices by region"
	>
		<template #col-name="{ text, expandable, expanded, level, toggleExpanded }">
			<span :style="{ paddingInlineStart: `${level * 1.25}em` }">
				<button
					v-if="expandable"
					type="button"
					:aria-expanded="expanded"
					:aria-label="`Region ${text}`"
					@click="toggleExpanded"
				>
					{{ expanded ? '▾' : '▸' }}
				</button>
				{{ text }}
			</span>
		</template>
	</Table>
	<p>Open: {{ open.length ? open.join(', ') : 'none' }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
</style>
