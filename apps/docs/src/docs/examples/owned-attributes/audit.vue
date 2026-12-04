<script setup lang="ts">
import { callerAttrs, tableOwnedAttrs } from '@ui-sdk-table/core'
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, ref } from 'vue'

type Check = { id: string; name: string }

// Names that a theme or an older version of an app may still set on cells.
const candidates = [
	'class',
	'title',
	'aria-label',
	'aria-hidden',
	'aria-description',
	'aria-valuenow',
	'aria-selected',
	'data-formula',
	'data-pick',
	'data-hint',
]
const rows = candidates.map((name) => ({ id: name, name }))
const columns: ColumnDef<Check>[] = [
	{ id: 'name', header: 'Attribute' },
	{
		id: 'verdict',
		header: 'Verdict',
		value: (row) => (tableOwnedAttrs.has(row.name) ? 'Dropped' : 'Kept'),
	},
]

const typed = ref('data-checking')
const verdict = computed(() =>
	callerAttrs({ [typed.value]: '' })?.[typed.value] === undefined ? 'Dropped' : 'Kept',
)
</script>

<template>
	<Table :rows="rows" :columns="columns" aria-label="Attributes of a theme" />
	<label>
		Check a name
		<input v-model="typed" />
	</label>
	<output data-testid="verdict">{{ verdict }}</output>
</template>
