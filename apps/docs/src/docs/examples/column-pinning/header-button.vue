<script setup lang="ts">
import { createTableController, Table, type ColumnDef, type ColumnPinning } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Fund = {
	id: string
	fund: string
	y1: number
	y3: number
	y5: number
	fee: number
	risk: number
}

const columns: ColumnDef<Fund>[] = [
	{ id: 'fund', header: 'Fund', width: 170 },
	{
		id: 'y1',
		header: '1 year',
		width: 100,
		format: 'percentage',
		formatOptions: { showUnit: true },
	},
	{
		id: 'y3',
		header: '3 years',
		width: 100,
		format: 'percentage',
		formatOptions: { showUnit: true },
	},
	{
		id: 'y5',
		header: '5 years',
		width: 100,
		format: 'percentage',
		formatOptions: { showUnit: true },
	},
	{ id: 'fee', header: 'Fee, %', width: 90, format: 'decimal' },
	{ id: 'risk', header: 'Risk', width: 80, format: 'integer' },
]

const funds: Fund[] = [
	{ id: 'f1', fund: 'Global Equity', y1: 0.124, y3: 0.081, y5: 0.093, fee: 0.22, risk: 5 },
	{ id: 'f2', fund: 'Green Bonds', y1: 0.041, y3: 0.012, y5: 0.019, fee: 0.15, risk: 2 },
	{ id: 'f3', fund: 'Asia Pacific', y1: 0.097, y3: 0.034, y5: 0.061, fee: 0.31, risk: 6 },
	{ id: 'f4', fund: 'Money Market', y1: 0.032, y3: 0.024, y5: 0.016, fee: 0.1, risk: 1 },
]

const controller = createTableController()
const pinning = shallowRef<ColumnPinning>({})
const pinned = (id: string) => !!pinning.value.start?.includes(id)
</script>

<template>
	<div class="pins">
		<Table
			v-model:column-pinning="pinning"
			:rows="funds"
			:columns="columns"
			:controller="controller"
			aria-label="Funds"
		>
			<!-- A button in every header pins its own column to the start. -->
			<template #header="{ column, label }">
				{{ label }}
				<button
					type="button"
					class="pin"
					:aria-pressed="pinned(column.id)"
					:aria-label="`Pin ${label}`"
					@click="controller.pinColumn(column.id, pinned(column.id) ? null : 'start')"
				>
					📌
				</button>
			</template>
		</Table>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
.pin {
	margin-inline-start: 4px;
	padding: 0 2px;
	border: 0;
	background: none;
	font-size: 12px;
	opacity: 0.35;
	cursor: pointer;
}
.pin[aria-pressed='true'] {
	opacity: 1;
}
</style>
