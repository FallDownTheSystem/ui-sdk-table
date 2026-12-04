<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Line = { id: string; time: string; level: string; text: string }

const LEVELS = ['info', 'info', 'info', 'warn', 'info', 'error']
const TEXTS = [
	'GET /orders 200',
	'cache miss for /prices',
	'slow query 1.8 s',
	'payment refused by bank',
]
const lines: Line[] = Array.from({ length: 20_000 }, (_, index) => {
	const seconds = index * 3
	const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
	return {
		id: `l${index + 1}`,
		time: clock.map((part) => String(part).padStart(2, '0')).join(':'),
		level: LEVELS[index % LEVELS.length] ?? 'info',
		text: TEXTS[index % TEXTS.length] ?? '',
	}
})

const columns: ColumnDef<Line>[] = [
	{ id: 'time', header: 'Time' },
	{ id: 'level', header: 'Level' },
	{ id: 'text', header: 'Message' },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Log" class="buttons">
		<input
			type="search"
			aria-label="Search the log"
			placeholder="Search the log"
			:value="view?.search ?? ''"
			@input="controller.setSearch(($event.target as HTMLInputElement).value)"
		/>
		<button type="button" @click="controller.scrollToRow('l1', 'start')">Oldest</button>
		<button type="button" @click="controller.scrollToRow('l20000', 'end')">Newest</button>
		<span>{{ view?.dataRowCount.toLocaleString('en-US') }} lines</span>
	</div>
	<div class="frame">
		<Table
			:rows="lines"
			:columns="columns"
			:controller="controller"
			:row-height="30"
			row-window
			sticky-header
			aria-label="Server log"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	align-items: center;
	gap: 8px;
}
.frame {
	block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
	font-family: ui-monospace, monospace;
	font-size: 13px;
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	inset-block-start: 0;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
