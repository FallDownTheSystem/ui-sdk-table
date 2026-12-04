<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Member = { id: string; name: string; handle: string }

// Stands in for a request to your server.
const taken = ['ada', 'admin', 'kofi', 'support']
const ask = (handle: string) =>
	new Promise<boolean>((resolve) => setTimeout(() => resolve(!taken.includes(handle)), 900))

// A schema may answer with a promise: the editor waits for it.
const freeHandle: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: async (value) => {
			const handle = String(value).trim().toLowerCase()
			if (!/^[a-z0-9_]{3,15}$/.test(handle))
				return { issues: [{ message: 'Use 3 to 15 letters, digits or _.' }] }
			return (await ask(handle))
				? { value: handle }
				: { issues: [{ message: `@${handle} is taken.` }] }
		},
	},
}

const columns: ColumnDef<Member>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'handle', header: 'Handle', schema: freeHandle },
]

const rows = shallowRef<Member[]>([
	{ id: 'm1', name: 'Maya Patel', handle: 'maya_p' },
	{ id: 'm2', name: 'Tomas Silva', handle: 'tsilva' },
	{ id: 'm3', name: 'Ines Duarte', handle: 'ines' },
])
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		aria-label="Member handles"
		@cell-edit="(edits: readonly CellEdit<Member>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
/* While the check runs, the cell says so. */
:deep(td[data-checking]) {
	background: light-dark(#fef3c7, #453817);
}
:deep(td[data-checking])::after {
	content: 'Checking…';
	margin-inline-start: 8px;
	font-size: 12px;
	color: light-dark(#92400e, #fcd34d);
}
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
</style>
