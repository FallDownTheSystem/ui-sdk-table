<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

type Mail = { id: string; from: string; subject: string; body: string }

const columns: ColumnDef<Mail>[] = [
	{ id: 'from', header: 'From' },
	{ id: 'subject', header: 'Subject' },
]

const mails: Mail[] = [
	{
		id: 'm1',
		from: 'Ada',
		subject: 'The plan for May',
		body: 'Here is the plan. Can we meet on Tuesday?',
	},
	{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', body: 'The invoice for April is attached.' },
	{
		id: 'm3',
		from: 'Maya',
		subject: 'Photos of the trip',
		body: 'Forty photos from the coast, and one of the dog.',
	},
	{
		id: 'm4',
		from: 'Leo',
		subject: 'Lunch on Friday?',
		body: 'The new place on Mill Lane, at one?',
	},
	{ id: 'm5', from: 'Nina', subject: 'Keys', body: 'I left the keys at the front desk.' },
]

const controller = createTableController()
const view = useTableView(controller)
// The preview follows the row of the active cell, whichever column it is in.
const open = computed(() => mails.find((mail) => mail.id === view.value?.activeCell?.rowId))
</script>

<template>
	<div class="mail">
		<Table :rows="mails" :columns="columns" :controller="controller" aria-label="Mail" />
		<section aria-label="Preview" class="preview">
			<template v-if="open">
				<h4>{{ open.subject }}</h4>
				<p>{{ open.body }}</p>
			</template>
			<p v-else>Move to a mail to read it.</p>
		</section>
	</div>
</template>

<style scoped>
.mail {
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
	align-items: start;
}
.preview {
	flex: 1 1 14em;
	padding: 8px 12px;
	border: 1px solid #8884;
	border-radius: 6px;
}
.preview h4 {
	margin: 0 0 4px;
}
:deep([data-slot='table-row']:has([data-active])) {
	background: color-mix(in oklab, royalblue 15%, Canvas);
}
</style>
