<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Contact = { id: string; name: string; city: string }

const FIRST = [
	'Ada',
	'Bo',
	'Cleo',
	'Dan',
	'Eva',
	'Finn',
	'Gil',
	'Hana',
	'Ivo',
	'Jade',
	'Kai',
	'Lena',
]
const LAST = [
	'Moreau',
	'Novak',
	'Olsen',
	'Pires',
	'Quinn',
	'Rossi',
	'Silva',
	'Tanaka',
	'Weber',
	'Young',
]
const CITIES = ['Bern', 'Oslo', 'Riga', 'Kyoto', 'Lima']
// The contacts come in the order of the letters, so the first one of a letter is found by its name.
const contacts: Contact[] = FIRST.flatMap((first) =>
	Array.from({ length: 300 }, (_, index) => ({
		first,
		name: `${first} ${LAST[index % LAST.length]} ${index + 1}`,
		city: CITIES[index % CITIES.length] ?? '',
	})),
).map(({ name, city }, index) => ({ id: `c${index + 1}`, name, city }))

const letters = FIRST.map((first) => first[0] ?? '')
const firstOf = (letter: string) => contacts.find((contact) => contact.name.startsWith(letter))?.id

const columns: ColumnDef<Contact>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'city', header: 'City' },
]

const controller = createTableController()
const jump = (letter: string) => {
	const id = firstOf(letter)
	if (id) controller.scrollToRow(id, 'start')
}
</script>

<template>
	<div class="book">
		<nav aria-label="Letters" class="letters">
			<button v-for="letter in letters" :key="letter" type="button" @click="jump(letter)">
				{{ letter }}
			</button>
		</nav>
		<div class="frame">
			<Table
				:rows="contacts"
				:columns="columns"
				:controller="controller"
				:row-height="32"
				row-window
				aria-label="Contacts"
			/>
		</div>
	</div>
</template>

<style scoped>
.book {
	display: flex;
	gap: 8px;
}
.letters {
	display: flex;
	flex-direction: column;
	gap: 2px;
}
.letters button {
	min-inline-size: 2em;
	padding: 0;
}
.frame {
	flex: 1;
	block-size: 300px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
