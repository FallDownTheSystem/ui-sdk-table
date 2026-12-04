<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Message = { id: string; author: string; text: string }

const AUTHORS = ['Ines', 'Tomas', 'Mira', 'Jonah']
const TEXTS = [
	'Deployed.',
	'The build of the docs failed on a missing link. I fixed the link and started it again.',
	'Lunch?',
	'The numbers of last week are in the shared sheet. Sales went up in the north, the south stayed where it was, and the west lost two large customers to a cheaper offer.',
	'Thanks!',
]
const messages: Message[] = Array.from({ length: 2_000 }, (_, index) => ({
	id: `m${index + 1}`,
	author: AUTHORS[index % AUTHORS.length] ?? '',
	text: `${index + 1}. ${TEXTS[(index * 3) % TEXTS.length] ?? ''}`,
}))

const columns: ColumnDef<Message>[] = [
	{ id: 'author', header: 'From' },
	{ id: 'text', header: 'Message' },
]

const controller = createTableController()
</script>

<template>
	<div role="toolbar" aria-label="Jump" class="buttons">
		<button type="button" @click="controller.scrollToRow('m1000', 'start')">Message 1,000</button>
		<button type="button" @click="controller.scrollToRow('m2000', 'end')">Last message</button>
	</div>
	<!-- No rowHeight: the window measures each row, and counts with 56 pixels for a row it did not measure yet. -->
	<div class="frame">
		<Table
			:rows="messages"
			:columns="columns"
			:controller="controller"
			:estimated-row-height="56"
			row-window
			aria-label="Messages of the team"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.frame {
	block-size: 280px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep([data-slot='table-cell']) {
	vertical-align: top;
}
.frame :deep(td:last-child) {
	white-space: normal;
	max-inline-size: 420px;
}
</style>
