<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'
import { check, euro, products, type Product } from '../../data'

const columns: ColumnDef<Product>[] = [
	// The name is not for sale: this column cannot be edited.
	{ id: 'name', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'currency',
		// A phone shows its number keyboard in the editor of this column.
		numberKeyboard: true,
		formatOptions: euro,
		aggregate: 'mean',
		schema: check((value) =>
			typeof value === 'number' && Number.isFinite(value) && value >= 0
				? undefined
				: 'A price is a number, zero or more.',
		),
	},
	{
		id: 'stock',
		header: 'In stock',
		format: 'integer',
		numberKeyboard: true,
		aggregate: 'sum',
		schema: check((value) =>
			Number.isInteger(value) && Number(value) >= 0 ? undefined : 'Stock is a whole number.',
		),
	},
]
// The table reports an edit and never writes a row: the rows are yours.
const rows = shallowRef(products.slice(0, 3))
const last = shallowRef('Nothing edited yet')

const drafts = new WeakMap<HTMLInputElement, string>()
function pattern(target: EventTarget | null) {
	if (!(target instanceof Element)) return
	const id = target.closest('td')?.dataset.column
	if (id === 'price') return /^\d*(?:\.\d*)?$/
	if (id === 'stock') return /^\d*$/
}
function beforeInsert(event: InputEvent | ClipboardEvent) {
	const input = event.target
	const rule = pattern(input)
	if (!(input instanceof HTMLInputElement) || !rule) return
	const text =
		event instanceof ClipboardEvent ? event.clipboardData?.getData('text/plain') : event.data
	if (text == null) return
	const next =
		input.value.slice(0, input.selectionStart ?? 0) +
		text +
		input.value.slice(input.selectionEnd ?? input.value.length)
	if (!rule.test(next)) event.preventDefault()
}
function remember(event: Event) {
	const input = event.target
	const rule = pattern(input)
	if (!(input instanceof HTMLInputElement) || !rule) return
	if (rule.test(input.value)) drafts.set(input, input.value)
	else input.value = drafts.get(input) ?? ''
}
function startEdit(event: KeyboardEvent) {
	if (
		!(event.target instanceof HTMLTableCellElement) ||
		event.altKey ||
		event.ctrlKey ||
		event.metaKey ||
		event.key.length !== 1 ||
		event.key === ' '
	)
		return
	if (pattern(event.target)?.test(event.key) === false) {
		event.preventDefault()
		event.stopPropagation()
	}
}
function onCellEdit(edits: readonly CellEdit<Product>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	const [edit] = edits
	if (edit)
		last.value = `${edit.row.name}: ${edit.column.header} ${edit.previous} to ${edit.value}, by ${details.reason}`
}
</script>

<template>
	<div
		class="demo"
		@beforeinput.capture="beforeInsert"
		@paste.capture="beforeInsert"
		@input.capture="remember"
		@focusin="remember"
		@keydown.capture="startEdit"
	>
		<div class="scene">
			<p class="scene-title">Price list</p>
			<p class="scene-sub">Coffee and tea, by the bag</p>
		</div>
		<div class="sink-frame">
			<Table
				:rows="rows"
				:columns="columns"
				editable
				sticky-header
				sticky-footer
				aria-label="Products with prices that can be edited"
				@cell-edit="onCellEdit"
			>
				<template #foot-name>Mean price, all stock</template>
			</Table>
		</div>
		<p class="demo-note" role="status" data-testid="last-edit">{{ last }}</p>
	</div>
</template>
