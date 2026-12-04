<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type RowAttrsContext,
	type StandardSchemaV1,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Person = { id: string; name: string; email: string; city: string }

const me = 'kofi'

function check(test: (value: unknown) => string | undefined): StandardSchemaV1 {
	return {
		'~standard': {
			version: 1,
			vendor: 'example',
			validate: (value) => {
				const message = test(value)
				return message === undefined ? { value } : { issues: [{ message }] }
			},
		},
	}
}

// A person edits their own row only.
const own = (row: Person) => row.id === me
const columns: ColumnDef<Person>[] = [
	{
		id: 'name',
		header: 'Name',
		editable: own,
		schema: check((value) => (String(value).trim() ? undefined : 'Your name cannot be empty.')),
	},
	{
		id: 'email',
		header: 'Email',
		editable: own,
		schema: check((value) =>
			/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(value))
				? undefined
				: 'Write an email such as kofi@example.com.',
		),
	},
	{ id: 'city', header: 'City', editable: own },
]

const rows = shallowRef<Person[]>([
	{ id: 'ada', name: 'Ada Lovelace', email: 'ada@example.com', city: 'London' },
	{ id: 'kofi', name: 'Kofi Mensah', email: 'kofi@example.com', city: 'Accra' },
	{ id: 'ines', name: 'Ines Duarte', email: 'ines@example.com', city: 'Porto' },
	{ id: 'leo', name: 'Leo Martin', email: 'leo@example.com', city: 'Lyon' },
])
const rowAttrs = (context: RowAttrsContext<Person>) =>
	context.kind === 'row' && context.node.id === me ? { class: 'mine' } : undefined
const last = shallowRef('Your row is the one with the mark.')

function onCellEdit(edits: readonly CellEdit<Person>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `Saved your ${edits.map((edit) => edit.column.header).join(', ')} (${details.reason}).`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:row-attrs="rowAttrs"
		aria-label="Team profiles"
		@cell-edit="onCellEdit"
	/>
	<p role="status">{{ last }}</p>
</template>

<style scoped>
:deep(tr.mine) {
	background: light-dark(#eff6ff, #223758);
	box-shadow: inset 3px 0 0 light-dark(#2563eb, #7b93f0);
}
:deep(td[data-editable]) {
	cursor: text;
}
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
</style>
