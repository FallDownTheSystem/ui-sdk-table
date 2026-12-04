<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Table, type ColumnDef, type ColumnWidths } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Entry = { id: string; time: string; level: string; service: string; message: string }

const columns: ColumnDef<Entry>[] = [
	{ id: 'time', header: 'Time', width: 90 },
	{ id: 'level', header: 'Level', width: 70 },
	{ id: 'service', header: 'Service', width: 110 },
	{ id: 'message', header: 'Message', width: 260 },
]

const entries: Entry[] = [
	{
		id: 'e1',
		time: '14:02:11',
		level: 'info',
		service: 'checkout',
		message: 'Order 5512 paid by card',
	},
	{
		id: 'e2',
		time: '14:02:13',
		level: 'warn',
		service: 'mailer',
		message: 'Retrying the receipt for order 5512',
	},
	{
		id: 'e3',
		time: '14:02:20',
		level: 'error',
		service: 'search',
		message: 'Index shard 3 did not answer in 2 s',
	},
	{ id: 'e4', time: '14:02:31', level: 'info', service: 'checkout', message: 'Order 5513 placed' },
	{ id: 'e5', time: '14:02:40', level: 'info', service: 'auth', message: 'User 88 signed in' },
]

// A preset is a whole set of widths, in one change.
const presets: Record<string, ColumnWidths> = {
	Messages: { time: 70, level: 50, service: 80, message: 420 },
	Services: { time: 90, level: 70, service: 200, message: 260 },
}
const widths = shallowRef<ColumnWidths>({})
</script>

<template>
	<div>
		<Button v-for="(preset, name) in presets" :key="name" @click="widths = preset">
			{{ name }} first
		</Button>
		<Button @click="widths = {}">As defined</Button>
	</div>
	<div class="frame">
		<Table
			v-model:column-widths="widths"
			:rows="entries"
			:columns="columns"
			resizable
			aria-label="Service log"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
