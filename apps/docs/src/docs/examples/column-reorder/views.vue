<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Patient = {
	id: string
	name: string
	room: string
	doctor: string
	admitted: string
	diet: string
}

const columns: ColumnDef<Patient>[] = [
	{ id: 'name', header: 'Patient' },
	{ id: 'room', header: 'Room' },
	{ id: 'doctor', header: 'Doctor' },
	{ id: 'admitted', header: 'Admitted', format: 'date' },
	{ id: 'diet', header: 'Diet' },
]

const patients: Patient[] = [
	{
		id: 'p1',
		name: 'H. Okafor',
		room: '204',
		doctor: 'Dr Lind',
		admitted: '2026-11-28',
		diet: 'Low salt',
	},
	{
		id: 'p2',
		name: 'M. Novak',
		room: '207',
		doctor: 'Dr Sato',
		admitted: '2026-11-30',
		diet: 'None',
	},
	{
		id: 'p3',
		name: 'R. Alvarez',
		room: '211',
		doctor: 'Dr Lind',
		admitted: '2026-12-01',
		diet: 'Diabetic',
	},
	{
		id: 'p4',
		name: 'E. Brandt',
		room: '215',
		doctor: 'Dr Moreau',
		admitted: '2026-12-02',
		diet: 'Soft food',
	},
]

// Each team reads the same list in its own order. Columns not listed come after.
const views: Record<string, readonly string[]> = {
	Nurses: ['room', 'name', 'diet'],
	Doctors: ['doctor', 'name', 'admitted'],
	Kitchen: ['diet', 'room'],
}
const order = shallowRef<readonly string[]>([])
</script>

<template>
	<div>
		<Button
			v-for="(ids, name) in views"
			:key="name"
			:aria-pressed="order === ids"
			@click="order = ids"
			>{{ name }}</Button
		>
	</div>
	<div class="moves">
		<Table
			v-model:column-order="order"
			:rows="patients"
			:columns="columns"
			reorderable
			locale="en-GB"
			aria-label="Ward list"
		/>
	</div>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
</style>
