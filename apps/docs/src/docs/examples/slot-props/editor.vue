<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Part = { id: string; name: string; qty: number }

// A refused value keeps the editor open, and the slot gets its message as `error`.
const wholeQty: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) >= 0
				? { value }
				: { issues: [{ message: 'Type a whole number of 0 or more.' }] },
	},
}

const columns: ColumnDef<Part>[] = [
	{ id: 'name', header: 'Part', editable: false },
	{
		id: 'qty',
		header: 'Quantity',
		format: 'integer',
		schema: wholeQty,
	},
]

const rows = shallowRef<Part[]>([
	{ id: 'p1', name: 'Hinge', qty: 40 },
	{ id: 'p2', name: 'Bracket', qty: 12 },
	{ id: 'p3', name: 'Wood screw', qty: 250 },
	{ id: 'p4', name: 'Shelf pin', qty: 64 },
])

// The field starts with the text once and keeps what the person typed, also after a refusal.
const started = new WeakSet<HTMLInputElement>()
const start = (el: unknown, text: string | undefined) => {
	if (!(el instanceof HTMLInputElement) || started.has(el)) return
	started.add(el)
	el.value = text ?? ''
	queueMicrotask(() => el.select())
}
// `save` takes a value, not a text: the schema checks a number.
const number = (event: Event) => Number((event.target as HTMLInputElement).value)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		aria-label="Parts in stock"
		@cell-edit="(edits: readonly CellEdit<Part>[]) => (rows = applyEdits(rows, edits))"
	>
		<!-- What the slot gets is `editorProps`: the text, the error and the way to save. -->
		<template #edit-qty="{ text, error, mode, typed, save, cancel }">
			<input
				:ref="(el) => start(el, mode === 'replace' ? typed : text)"
				aria-label="Quantity"
				:aria-invalid="error ? 'true' : undefined"
				@keydown.enter.stop.prevent="save(number($event), $event)"
				@keydown.escape.stop.prevent="cancel()"
				@keydown.stop
			/>
			<small v-if="error" class="error">{{ error }}</small>
		</template>
	</Table>
</template>

<style scoped>
.error {
	display: block;
	color: light-dark(darkred, #f08a8a);
}
</style>
