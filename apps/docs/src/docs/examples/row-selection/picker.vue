<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Person = { id: string; name: string; team: string; away: boolean }

const people: Person[] = [
	{ id: 'p1', name: 'Ada Lindqvist', team: 'Design', away: false },
	{ id: 'p2', name: 'Leo Brandt', team: 'Support', away: true },
	{ id: 'p3', name: 'Maya Okafor', team: 'Engineering', away: false },
	{ id: 'p4', name: 'Tomas Reyes', team: 'Sales', away: false },
	{ id: 'p5', name: 'Nina Sato', team: 'Engineering', away: true },
]

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'team', header: 'Team' },
	{ id: 'away', header: 'Status', value: (person) => (person.away ? 'Away' : 'In') },
]

// Someone who is away cannot take the ticket.
const canSelect = (person: Person) => !person.away
const selected = shallowRef<string[]>([])
const assigned = shallowRef<Person>()
const choice = computed(() => people.find((person) => person.id === selected.value[0]))
</script>

<template>
	<p data-testid="assignee">Ticket 1042 goes to: {{ assigned?.name ?? 'nobody yet' }}</p>
	<Table
		v-model:selected="selected"
		:rows="people"
		:columns="columns"
		:can-select="canSelect"
		selection="single"
		aria-label="Assign to"
	/>
	<div class="actions">
		<button type="button" :disabled="!choice" @click="assigned = choice">
			Assign{{ choice ? ` to ${choice.name}` : '' }}
		</button>
	</div>
</template>

<style scoped>
.actions {
	margin-block-start: 8px;
}
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
:deep([data-slot='table-body'] [data-slot='table-row']:not([aria-selected])) {
	color: GrayText;
}
</style>
