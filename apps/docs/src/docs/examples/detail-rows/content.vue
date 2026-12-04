<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Room = { id: string; name: string; floor: number; seats: number; gear: string[] }

const rooms: Room[] = [
	{ id: 'atlas', name: 'Atlas', floor: 1, seats: 4, gear: ['Screen', 'Whiteboard'] },
	{ id: 'borea', name: 'Borea', floor: 2, seats: 10, gear: ['Projector', 'Phone', 'Camera'] },
	{ id: 'calla', name: 'Calla', floor: 2, seats: 6, gear: ['Screen'] },
]

const columns: ColumnDef<Room>[] = [
	{ id: 'name', header: 'Room' },
	{ id: 'floor', header: 'Floor', format: 'integer' },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const hasDetail = () => true
</script>

<template>
	<Table :rows="rooms" :columns="columns" :has-detail="hasDetail" aria-label="Meeting rooms">
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Gear of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<!-- The detail gets the row, its node, and toggleExpanded to close it from inside. -->
		<template #detail="{ row, node, toggleExpanded }">
			<div class="detail">
				<ul>
					<li v-for="item in row.gear" :key="item">{{ item }}</li>
				</ul>
				<span class="id">Room id {{ node.id }}</span>
				<button type="button" @click="toggleExpanded">Close</button>
			</div>
		</template>
	</Table>
</template>

<style scoped>
.detail {
	display: flex;
	align-items: center;
	gap: 16px;
}
.detail ul {
	display: flex;
	gap: 12px;
	margin: 0;
	padding: 0;
	list-style: none;
}
.id {
	opacity: 0.6;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#f4f4f5, #262625);
}
</style>
