<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Part = { id: string; title: string; minutes: number; children?: Part[] }

// The lessons of a course: a module sorts, the lessons in it keep the order of the course.
const course: Part[] = [
	{
		id: 'm1',
		title: 'Basics',
		minutes: 50,
		children: [
			{ id: 'm1/1', title: '1. Install', minutes: 10 },
			{ id: 'm1/2', title: '2. First table', minutes: 25 },
			{ id: 'm1/3', title: '3. Columns', minutes: 15 },
		],
	},
	{
		id: 'm2',
		title: 'Editing',
		minutes: 35,
		children: [
			{ id: 'm2/1', title: '1. Edit a cell', minutes: 20 },
			{ id: 'm2/2', title: '2. Check a value', minutes: 15 },
		],
	},
	{ id: 'm3', title: 'Wrap up', minutes: 5 },
]

const getChildren = (part: Part) => part.children

const columns: ColumnDef<Part>[] = [
	{ id: 'title', header: 'Lesson', sortable: true },
	{ id: 'minutes', header: 'Minutes', sortable: true, format: 'integer' },
]

const sortChildren = shallowRef(false)
</script>

<template>
	<label class="bar">
		<input v-model="sortChildren" type="checkbox" />
		Sort the lessons inside a module too
	</label>
	<Table
		:rows="course"
		:columns="columns"
		:get-children="getChildren"
		:sort-children="sortChildren"
		:default-expanded="['m1', 'm2']"
		aria-label="Lessons of a course"
	>
		<template #col-title="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Module ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
	</Table>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 6px;
	align-items: center;
	margin-block-end: 8px;
}
</style>
