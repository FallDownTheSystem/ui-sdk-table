<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	Table,
	useEditDraft,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Line = { id: string; product: string; price: number; quantity: number; note: string }

const wholeQuantity: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 500
				? { value }
				: { issues: [{ message: 'Order 0 to 500 whole items.' }] },
	},
}

const money = { currency: 'USD' }
const columns: ColumnDef<Line>[] = [
	{ id: 'product', header: 'Product', editable: false },
	{ id: 'price', header: 'Price', format: 'currency', formatOptions: money, editable: false },
	{
		id: 'quantity',
		header: 'Quantity',
		format: 'integer',
		numberKeyboard: true,
		schema: wholeQuantity,
	},
	{ id: 'note', header: 'Note' },
]

const rows = shallowRef<Line[]>([
	{ id: 'pens', product: 'Gel pens, 12', price: 8.5, quantity: 4, note: '' },
	{ id: 'books', product: 'Notebooks A5', price: 3.2, quantity: 20, note: 'Dotted' },
	{ id: 'tape', product: 'Packing tape', price: 2.75, quantity: 6, note: '' },
	{ id: 'labels', product: 'Shipping labels', price: 14, quantity: 2, note: '' },
])
const draft = useEditDraft(rows)
const editing = shallowRef(false)

// The total reads the draft, so it follows each edit before Save.
const total = computed(() =>
	new Intl.NumberFormat('en-US', { style: 'currency', ...money }).format(
		draft.rows.value.reduce((sum, line) => sum + line.price * line.quantity, 0),
	),
)

function save() {
	rows.value = applyEdits(rows.value, draft.save())
	editing.value = false
}
function cancel() {
	draft.cancel()
	editing.value = false
}
</script>

<template>
	<div class="actions">
		<Button v-if="!editing" @click="editing = true">Edit order</Button>
		<template v-else>
			<Button @click="save">Save order</Button>
			<Button @click="cancel">Discard</Button>
		</template>
	</div>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		:entry="editing"
		locale="en-US"
		aria-label="Order lines"
		@cell-edit="draft.onCellEdit"
	/>
	<p class="total">Total: <strong>{{ total }}</strong></p>
</template>

<style scoped>
.actions {
	display: flex;
	gap: 8px;
	margin-block-end: 8px;
}
:deep([data-entry] td[data-editable]) {
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
.total {
	text-align: end;
	font-variant-numeric: tabular-nums;
}
</style>
