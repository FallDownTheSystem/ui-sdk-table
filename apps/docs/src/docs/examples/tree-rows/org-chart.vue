<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Person = { id: string; name: string; role: string; reports?: Person[] }

const company: Person[] = [
	{
		id: 'nora',
		name: 'Nora Lind',
		role: 'Chief executive',
		reports: [
			{
				id: 'omar',
				name: 'Omar Haddad',
				role: 'Head of product',
				reports: [
					{ id: 'pia', name: 'Pia Berg', role: 'Designer' },
					{ id: 'raf', name: 'Raf Costa', role: 'Engineer' },
					{ id: 'sun', name: 'Sun Li', role: 'Engineer' },
				],
			},
			{
				id: 'tess',
				name: 'Tess Moreau',
				role: 'Head of sales',
				reports: [{ id: 'udo', name: 'Udo Klein', role: 'Account manager' }],
			},
		],
	},
]

const getChildren = (person: Person) => person.reports

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'role', header: 'Role' },
	{ id: 'team', header: 'Team', value: (person) => person.reports?.length ?? 0, format: 'integer' },
]

const controller = createTableController()
</script>

<template>
	<Table
		:rows="company"
		:columns="columns"
		:controller="controller"
		:get-children="getChildren"
		:default-expanded="['nora']"
		aria-label="Who reports to whom"
	>
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Team of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			<span v-else class="leaf" aria-hidden="true">•</span>
			{{ text }}
		</template>
	</Table>
	<button type="button" @click="controller.expandAll()">Show everyone</button>
</template>

<style scoped>
/* The level of a row is its aria-level: one rule per level indents it. */
:deep(tr[aria-level='2'] > :first-child) {
	padding-inline-start: 1.5em;
}
:deep(tr[aria-level='3'] > :first-child) {
	padding-inline-start: 3em;
}
:deep(tr[aria-level='1']) {
	font-weight: 600;
}
.leaf {
	display: inline-block;
	inline-size: 1.6em;
	text-align: center;
}
</style>
