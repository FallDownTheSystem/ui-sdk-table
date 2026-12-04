<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

type Trade = { id: string; number: number; symbol: string; price: number }

const SYMBOLS = ['ACME', 'BOLT', 'CORA', 'DUNE', 'ELMO']
const trades: Trade[] = Array.from({ length: 5_000 }, (_, index) => ({
	id: `t${index + 1}`,
	number: index + 1,
	symbol: SYMBOLS[index % SYMBOLS.length] ?? '',
	price: 100 + ((index * 131) % 900) / 10,
}))

const columns: ColumnDef<Trade>[] = [
	{ id: 'number', header: 'Trade', format: 'integer' },
	{ id: 'symbol', header: 'Symbol' },
	{ id: 'price', header: 'Price', format: 'decimal' },
]

const overscan = shallowRef(8)
// Count the rows in the page, to see what the window renders.
const frame = useTemplateRef<HTMLElement>('frame')
const rendered = shallowRef(0)
const count = () => {
	rendered.value = frame.value?.querySelectorAll('[data-slot="table-row"]').length ?? 0
}
let observer: MutationObserver | undefined
onMounted(() => {
	count()
	observer = new MutationObserver(count)
	if (frame.value) observer.observe(frame.value, { childList: true, subtree: true })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
	<p class="bar">
		<label>
			Overscan
			<select v-model.number="overscan">
				<option :value="0">0</option>
				<option :value="8">8 (the default)</option>
				<option :value="40">40</option>
			</select>
		</label>
		<span>Rows in the page: {{ rendered }}</span>
	</p>
	<div ref="frame" class="frame">
		<Table
			:rows="trades"
			:columns="columns"
			:row-height="35"
			:overscan="overscan"
			row-window
			sticky-header
			aria-label="Trades of the day"
		/>
	</div>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 20px;
	align-items: center;
}
.frame {
	block-size: 250px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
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
