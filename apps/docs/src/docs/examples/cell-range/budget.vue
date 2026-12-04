<script setup lang="ts">
import {
	createTableController,
	Table,
	useSelectionSummary,
	type ColumnDef,
} from '@ui-sdk-table/vue'

type Line = { id: string; item: string; jan: number; feb: number; mar: number }

const money = { currency: 'EUR', showUnit: true }
const columns: ColumnDef<Line>[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'jan', header: 'Jan', format: 'currency', formatOptions: money },
	{ id: 'feb', header: 'Feb', format: 'currency', formatOptions: money },
	{ id: 'mar', header: 'Mar', format: 'currency', formatOptions: money },
]

const rows: Line[] = [
	{ id: 'rent', item: 'Rent', jan: 1800, feb: 1800, mar: 1800 },
	{ id: 'cloud', item: 'Cloud', jan: 412, feb: 389, mar: 455 },
	{ id: 'travel', item: 'Travel', jan: 0, feb: 1240, mar: 310 },
	{ id: 'coffee', item: 'Coffee', jan: 96, feb: 88, mar: 104 },
]

const controller = createTableController()
const summary = useSelectionSummary(controller)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		locale="en-US"
		aria-label="Budget for the first quarter"
	/>
	<!-- A plain line, not a live region: it changes with every step of a drag. -->
	<dl class="status" aria-label="Selected cells">
		<template v-if="summary && summary.numbers > 0">
			<div>
				<dt>Count</dt>
				<dd>{{ summary.numbers }}</dd>
			</div>
			<div>
				<dt>Sum</dt>
				<dd>{{ summary.texts.sum }}</dd>
			</div>
			<div>
				<dt>Average</dt>
				<dd>{{ summary.texts.mean }}</dd>
			</div>
			<div>
				<dt>Min</dt>
				<dd>{{ summary.texts.min }}</dd>
			</div>
			<div>
				<dt>Max</dt>
				<dd>{{ summary.texts.max }}</dd>
			</div>
		</template>
		<div v-else>
			<dt>Select amounts</dt>
			<dd>to add them up</dd>
		</div>
	</dl>
</template>

<style scoped>
.status {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: 4px 20px;
	margin: 0;
	font-size: 13px;
}
.status div {
	display: flex;
	gap: 6px;
}
.status dt {
	opacity: 0.65;
}
.status dd {
	margin: 0;
	font-variant-numeric: tabular-nums;
}
</style>
