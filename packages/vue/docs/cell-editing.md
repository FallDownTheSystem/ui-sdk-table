# Editing

Let a person change the value of a cell, check it first, and put it into your rows.

Editing is how a person fixes a price, counts stock, renames a task or corrects a typo where the value stands, without a form beside the table. Turn it on with `editable`. The table never writes a row. It reports the edits, and the app decides whether to apply them to its rows. `applyEdits` does that for plain rows.

```vue title="prices.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Product = { id: string; name: string; price: number; stock: number }

// Any Standard Schema works: Zod, Valibot, ArkType. This one is written by hand.
function check(test: (value: unknown) => string | undefined): StandardSchemaV1 {
	return {
		'~standard': {
			version: 1,
			vendor: 'example',
			validate: (value) => {
				const message = test(value)
				return message === undefined ? { value } : { issues: [{ message }] }
			},
		},
	}
}

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'decimal',
		numberKeyboard: true,
		schema: check((value) =>
			typeof value === 'number' && value >= 0 ? undefined : 'A price is a number, zero or more.',
		),
	},
	{
		id: 'stock',
		header: 'In stock',
		format: 'integer',
		numberKeyboard: true,
		schema: check((value) =>
			Number.isInteger(value) && Number(value) >= 0 ? undefined : 'Stock is a whole number.',
		),
	},
]

// The rows are yours. The table reports an edit and never writes a row.
const rows = shallowRef<Product[]>([
	{ id: 'p1', name: 'Green tea', price: 6.5, stock: 40 },
	{ id: 'p2', name: 'Dark coffee', price: 9.9, stock: 12 },
	{ id: 'p3', name: 'Oat cookies', price: 3.2, stock: 75 },
])
const last = shallowRef('Nothing edited yet.')

function onCellEdit(edits: readonly CellEdit<Product>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	const [edit] = edits
	if (edit)
		last.value = `${edit.row.name}: ${edit.column.header} ${edit.previous} to ${edit.value}, by ${details.reason}`
}
</script>

<template>
	<Table :rows="rows" :columns="columns" editable aria-label="Prices" @cell-edit="onCellEdit" />
	<p role="status">{{ last }}</p>
</template>
```

Double-press a price, type 7, and press Enter. The line under the table says what changed. Type -1 and the editor stays open with the reason. Product names cannot be edited.

## What it does

- **Opening.** Enter, F2 or a double press opens the editor of a cell with its value; a character opens it with that character.
- **Checking.** The text becomes a value through `parse` of the column, and the `schema` of the column checks it. A refusal keeps the editor open with the reason.
- **Reporting.** A value that passes is reported through `onCellEdit`, with the reason it came: a key, a press elsewhere, a paste or code.
- **Your rows.** The table never writes a row. The app puts the values in, with `applyEdits` or its own code, or refuses them.
- **Your own editor.** A slot replaces the text field for every column or for one, and its save goes through the same check.
- **Focus.** Enter saves and focus goes back to the cell; Tab saves and goes to the next cell. In the [entry mode](./entry-mode.md) a whole table becomes a form.

## Use it

### Turn it on

`editable` on the table lets a person edit every cell. `editable` on a column says otherwise for its cells: `false`, or a function `(row) => boolean` for some rows.

```ts
editable: true,
columns: [
	{ id: 'name', header: 'Product', editable: false },
	{ id: 'price', header: 'Price' },
],
```

### Put the edits into your rows

The core `onCellEdit` callback gets `(edits, details)`. Each edit has `rowId`, `columnId`, `row` (your object, as it was before), `column`, `value` and `previous`. `details.reason` says how it came: `enter-key`, `tab-key`, `focus-out`, `paste` or `imperative`. `details.cancel()` refuses the edit.

`applyEdits(rows, edits, getRowId?)` returns a new array with a new object for each row that changed. The other rows stay the same objects. It finds the row of an edit by its object, and by its id when the object was replaced already. Pass the `getRowId` of the table when it has one. It reads the top level only: the child rows of a tree need your own code.

```ts
onCellEdit: (edits) => {
	rows = applyEdits(rows, edits)
}
```

Listen for `@cell-edit` on `Table` to receive the edits and details.

### Show it

A cell that can be edited has `data-editable`, `data-editing` while its editor is open and `data-checking` while a check runs. The editor is `[data-slot='table-editor']`, and the reason of a refusal is `[data-slot='table-edit-error']`.

```css
td[data-editable] {
	cursor: text;
}
[data-slot='table-edit-error'] {
	color: firebrick;
}
```

## Check a value

A text becomes a value in two steps:

1. `parse(text, row)` of the column makes the value. Without it, the value that the cell holds now decides: a number stays a number, a boolean a boolean, a date a date, and anything else gets the text. An empty text empties a number or a date. A `parse` that throws refuses the text, and its message is the reason.
2. `schema` of the column checks the value. Any Standard Schema works: Zod, Valibot, ArkType. A refusal keeps the editor open with the message of the schema.

```ts
{ id: 'grams', header: 'Weight (g)', format: 'integer', parse: grams, schema: upTo30kg }
```

```vue title="weights.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Parcel = { id: string; to: string; grams: number }

// `parse` turns the text into a value. An error it throws is the reason the person reads.
function grams(text: string): number {
	const match = /^\s*(\d+(?:\.\d+)?)\s*(kg|g)?\s*$/i.exec(text)
	if (!match) throw new Error('Write a weight such as 800 g or 1.2 kg.')
	const amount = Number(match[1])
	return Math.round(match[2]?.toLowerCase() === 'kg' ? amount * 1000 : amount)
}

// The schema checks the value that `parse` made. Any Standard Schema works.
const upTo30kg: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			typeof value === 'number' && value > 0 && value <= 30000
				? { value }
				: { issues: [{ message: 'A parcel weighs more than 0 g and 30 kg at most.' }] },
	},
}

const columns: ColumnDef<Parcel>[] = [
	{ id: 'to', header: 'Ship to', editable: false },
	{ id: 'grams', header: 'Weight (g)', format: 'integer', parse: grams, schema: upTo30kg },
]

const rows = shallowRef<Parcel[]>([
	{ id: 'a', to: 'Ada, Lisbon', grams: 850 },
	{ id: 'b', to: 'Kofi, Accra', grams: 2400 },
	{ id: 'c', to: 'Maya, Toronto', grams: 120 },
	{ id: 'd', to: 'Leo, Lyon', grams: 5100 },
])
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		locale="en-US"
		aria-label="Parcels"
		@cell-edit="(edits: readonly CellEdit<Parcel>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
</style>
```

Double-press the weight of Ada's parcel, type 1.2 kg and press Enter: the cell shows 1,200. Type heavy and press Enter: the editor stays open with the reason of parse. Type 40 kg: the schema refuses it.

`numberKeyboard: true` on a column gives the field of its editor `inputmode="decimal"`, so a phone shows its number keyboard. The field stays a text field and never `type="number"`.

## Check on a server

A check can answer with a promise: a schema whose `validate` is `async` asks your server whether a name is free. The editor then waits (`data-checking`), and Escape takes the edit back.

```css
td[data-checking] {
	background: lightyellow;
}
```

```vue title="handles.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Member = { id: string; name: string; handle: string }

// Stands in for a request to your server.
const taken = ['ada', 'admin', 'kofi', 'support']
const ask = (handle: string) =>
	new Promise<boolean>((resolve) => setTimeout(() => resolve(!taken.includes(handle)), 900))

// A schema may answer with a promise: the editor waits for it.
const freeHandle: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: async (value) => {
			const handle = String(value).trim().toLowerCase()
			if (!/^[a-z0-9_]{3,15}$/.test(handle))
				return { issues: [{ message: 'Use 3 to 15 letters, digits or _.' }] }
			return (await ask(handle))
				? { value: handle }
				: { issues: [{ message: `@${handle} is taken.` }] }
		},
	},
}

const columns: ColumnDef<Member>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'handle', header: 'Handle', schema: freeHandle },
]

const rows = shallowRef<Member[]>([
	{ id: 'm1', name: 'Maya Patel', handle: 'maya_p' },
	{ id: 'm2', name: 'Tomas Silva', handle: 'tsilva' },
	{ id: 'm3', name: 'Ines Duarte', handle: 'ines' },
])
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		aria-label="Member handles"
		@cell-edit="(edits: readonly CellEdit<Member>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
/* While the check runs, the cell says so. */
:deep(td[data-checking]) {
	background: light-dark(#fef3c7, #453817);
}
:deep(td[data-checking])::after {
	content: 'Checking…';
	margin-inline-start: 8px;
	font-size: 12px;
	color: light-dark(#92400e, #fcd34d);
}
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
</style>
```

Double-press Maya's handle, type ada and press Enter: the cell says Checking for a moment, then the editor stays open because ada is taken. Type ada_l and press Enter: it saves.

## Your own editor

In the [reference implementation](./reference-implementation.md), `editor` and `edit-{column id}` replace the built-in editor for every column or just one. They get `row`, `column`, `value`, `text`, `error`, `checking`, `mode`, `typed`, `inputMode`, `save(value, event)` and `cancel()`. The control must take focus itself. A `save` goes through the same check as the field of the table.

```vue title="own-editor.vue"
<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Order = { id: string; customer: string; status: string }

const statuses = ['New', 'Packed', 'Shipped', 'Delivered']

const columns: ColumnDef<Order>[] = [
	{ id: 'id', header: 'Order', editable: false },
	{ id: 'customer', header: 'Customer', editable: false },
	{ id: 'status', header: 'Status' },
]

const rows = shallowRef<Order[]>([
	{ id: '1041', customer: 'Leo Martin', status: 'New' },
	{ id: '1042', customer: 'Ada Okafor', status: 'Packed' },
	{ id: '1043', customer: 'Tomas Novak', status: 'Shipped' },
	{ id: '1044', customer: 'Maya Chen', status: 'New' },
])

// The control of a slot takes focus itself when the table shows it.
const focus = (el: unknown) => {
	if (el instanceof HTMLElement) queueMicrotask(() => el.focus())
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		aria-label="Orders"
		@cell-edit="(edits: readonly CellEdit<Order>[]) => (rows = applyEdits(rows, edits))"
	>
		<!-- `edit-status` replaces the editor of one column; `editor` would replace all. -->
		<template #edit-status="{ row, value, save, cancel }">
			<select
				:ref="focus"
				class="status-editor"
				:aria-label="`Status of order ${row.id}`"
				:value="value"
				@change="save(($event.target as HTMLSelectElement).value, $event)"
				@keydown.escape.stop.prevent="cancel()"
				@keydown.stop
			>
				<option v-for="status in statuses" :key="status">{{ status }}</option>
			</select>
		</template>
	</Table>
</template>

<style scoped>
.status-editor {
	font: inherit;
	inline-size: 100%;
}
</style>
```

Press the status of order 1041 and press Enter: a list opens in the cell. Pick Shipped: it saves at once and the cell shows Shipped. Escape closes the list and keeps the status.

## Edit from code

`controller.editCell(rowId, columnId, value)` gives a cell a value with the check of its column, and reports it with the reason `imperative`. It throws with the reason when the value is refused. `startEdit` opens the editor of a cell in view, and `cancelEdit` closes it.

```ts
controller.editCell('tea', 'stock', 50)
controller.startEdit('coffee', 'price')
```

```vue title="from-code.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Product = { id: string; name: string; price: number; stock: number }

const zeroOrMore: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			typeof value === 'number' && value >= 0
				? { value }
				: { issues: [{ message: 'Stock is zero or more.' }] },
	},
}

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', editable: false },
	{ id: 'price', header: 'Price', format: 'decimal', numberKeyboard: true },
	{ id: 'stock', header: 'In stock', format: 'integer', numberKeyboard: true, schema: zeroOrMore },
]

const rows = shallowRef<Product[]>([
	{ id: 'tea', name: 'Green tea', price: 6.5, stock: 40 },
	{ id: 'coffee', name: 'Dark coffee', price: 9.9, stock: 12 },
	{ id: 'cookies', name: 'Oat cookies', price: 3.2, stock: 75 },
])
const controller = createTableController()
const last = shallowRef('Nothing edited yet.')

function onCellEdit(edits: readonly CellEdit<Product>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	const [edit] = edits
	if (edit) last.value = `${edit.row.name}: ${edit.previous} to ${edit.value}, by ${details.reason}`
}

function setStock(id: string, value: number) {
	try {
		void controller.editCell(id, 'stock', value)
	} catch (error) {
		last.value = `Refused: ${error instanceof Error ? error.message : String(error)}`
	}
}
const stockOf = (id: string) => rows.value.find((row) => row.id === id)?.stock ?? 0
</script>

<template>
	<div class="actions">
		<Button @click="setStock('tea', stockOf('tea') + 10)">Add 10 tea</Button>
		<Button @click="setStock('tea', -5)">Set tea to -5</Button>
		<Button @click="controller.startEdit('coffee', 'price')">Edit coffee price</Button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		aria-label="Stock"
		@cell-edit="onCellEdit"
	/>
	<p role="status">{{ last }}</p>
</template>

<style scoped>
.actions {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin-block-end: 8px;
}
</style>
```

Press Add 10 tea: the stock of Green tea goes from 40 to 50 and the line says imperative. Press Set tea to -5: nothing changes and the line shows the refusal. Press Edit coffee price: its editor opens.

## What's read out

The editor has a name: "Edit Price" (message `editCell`). A refusal is read out at once, and the editor names it with `aria-errormessage`. The words come from the schema or from `parse`, else from the messages `notNumber`, `notDate` and `notBoolean` for a text that is no number, date or true or false, `invalidValue` when a schema gives no message, `editRefused` when a listener of `onCellEdit` cancels, and `editRowGone` when the row left the table while the value was checked ([messages](./reference-messages.md)).

## Examples

### Inventory

An inventory where only the items in use can be counted: `editable` on the columns is a function of the row, so a retired item keeps its numbers, and the value of the stock follows each edit.

```vue title="inventory.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Item = { id: string; item: string; count: number; cost: number; retired: boolean }

const wholeCount: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) >= 0
				? { value }
				: { issues: [{ message: 'Count whole items, zero or more.' }] },
	},
}

// A retired item keeps its numbers: a function of the row says which cells open.
const open = (row: Item) => !row.retired
const columns: ColumnDef<Item>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'count', header: 'Count', format: 'integer', editable: open, schema: wholeCount },
	{
		id: 'cost',
		header: 'Unit cost',
		format: 'currency',
		formatOptions: { currency: 'EUR' },
		editable: open,
	},
	{ id: 'note', header: 'Note', value: (row) => (row.retired ? 'Retired' : ''), editable: false },
]

const rows = shallowRef<Item[]>([
	{ id: 'lamp', item: 'Desk lamp', count: 8, cost: 34, retired: false },
	{ id: 'chair', item: 'Office chair', count: 14, cost: 129, retired: false },
	{ id: 'fax', item: 'Fax machine', count: 2, cost: 210, retired: true },
	{ id: 'screen', item: 'Monitor 27"', count: 11, cost: 245, retired: false },
	{ id: 'dock', item: 'USB-C dock', count: 6, cost: 89, retired: false },
])

const value = computed(() =>
	new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(
		rows.value.reduce((sum, row) => sum + row.count * row.cost, 0),
	),
)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		locale="en-US"
		aria-label="Inventory"
		@cell-edit="(edits: readonly CellEdit<Item>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p class="total">Stock value: <strong>{{ value }}</strong></p>
</template>

<style scoped>
:deep(td[data-editable]) {
	cursor: text;
}
:deep(td:not([data-editable])) {
	color: light-dark(#64748b, #a1a1aa);
}
.total {
	text-align: end;
	font-variant-numeric: tabular-nums;
}
</style>
```

Double-press the count of Desk lamp, type 12 and press Enter: the stock value under the table grows. Double-press the count of the retired Fax machine: no editor opens.

### Team profiles

A team list where each person edits their own row only, with a check of the email.

```vue title="profile.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type RowAttrsContext,
	type StandardSchemaV1,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Person = { id: string; name: string; email: string; city: string }

const me = 'kofi'

function check(test: (value: unknown) => string | undefined): StandardSchemaV1 {
	return {
		'~standard': {
			version: 1,
			vendor: 'example',
			validate: (value) => {
				const message = test(value)
				return message === undefined ? { value } : { issues: [{ message }] }
			},
		},
	}
}

// A person edits their own row only.
const own = (row: Person) => row.id === me
const columns: ColumnDef<Person>[] = [
	{
		id: 'name',
		header: 'Name',
		editable: own,
		schema: check((value) => (String(value).trim() ? undefined : 'Your name cannot be empty.')),
	},
	{
		id: 'email',
		header: 'Email',
		editable: own,
		schema: check((value) =>
			/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(value))
				? undefined
				: 'Write an email such as kofi@example.com.',
		),
	},
	{ id: 'city', header: 'City', editable: own },
]

const rows = shallowRef<Person[]>([
	{ id: 'ada', name: 'Ada Lovelace', email: 'ada@example.com', city: 'London' },
	{ id: 'kofi', name: 'Kofi Mensah', email: 'kofi@example.com', city: 'Accra' },
	{ id: 'ines', name: 'Ines Duarte', email: 'ines@example.com', city: 'Porto' },
	{ id: 'leo', name: 'Leo Martin', email: 'leo@example.com', city: 'Lyon' },
])
const rowAttrs = (context: RowAttrsContext<Person>) =>
	context.kind === 'row' && context.node.id === me ? { class: 'mine' } : undefined
const last = shallowRef('Your row is the one with the mark.')

function onCellEdit(edits: readonly CellEdit<Person>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `Saved your ${edits.map((edit) => edit.column.header).join(', ')} (${details.reason}).`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:row-attrs="rowAttrs"
		aria-label="Team profiles"
		@cell-edit="onCellEdit"
	/>
	<p role="status">{{ last }}</p>
</template>

<style scoped>
:deep(tr.mine) {
	background: light-dark(#eff6ff, #223758);
	box-shadow: inset 3px 0 0 light-dark(#2563eb, #7b93f0);
}
:deep(td[data-editable]) {
	cursor: text;
}
:deep([data-slot='table-edit-error']) {
	color: light-dark(#b91c1c, #ec7a72);
	font-size: 12px;
}
</style>
```

Double-press Kofi's email, type kofi@ and press Enter: the editor stays open with the reason. Type kofi@mensah.dev and press Enter: it saves. The rows of the others cannot be edited.

## Keyboard

| Key | On a cell that can be edited |
| --- | --- |
| Enter, F2 or a double press | Opens the editor with the value |
| A character | Opens the editor with that character |
| Enter in the editor | Saves, and focus goes back to the cell |
| Tab, Shift+Tab in the editor | Saves and goes to the next or the cell before |
| Escape in the editor | Closes it and puts the value back |
| A press elsewhere | Saves |

The arrows in the editor move the caret. Without an editor, Tab leaves the table; in the [entry mode](./entry-mode.md) it goes to the next cell that can be edited.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `editable` | Lets a person edit every cell. A column can say otherwise |
| `onCellEdit(edits, details)` | Runs when cells got new values. `details.cancel()` refuses them |

### Column keys

| Key | What it does |
| --- | --- |
| `editable` | `false`, or `(row) => boolean`, for the cells of the column |
| `parse(text, row)` | Makes the value from the text. A throw refuses it |
| `schema` | A Standard Schema that checks the value, also with a promise |
| `numberKeyboard` | Gives the field `inputmode="decimal"` |

### Methods

| Method | What it does |
| --- | --- |
| `editCell(rowId, columnId, value)` | Gives a cell a value with the check of its column, reason `imperative`. Throws when it is refused |
| `startEdit(rowId, columnId)` | Opens the editor of a cell in view |
| `cancelEdit()` | Closes the editor without a save |

### Attributes

- `data-editable` on a cell that can be edited, `data-editing` while its editor is open, `data-checking` while a check runs.
- The editor is `[data-slot='table-editor']`, with `aria-invalid` and `data-invalid` after a refusal. Its name is "Edit Price" (message `editCell`).
- The reason of a refusal is `[data-slot='table-edit-error']`, which the editor names with `aria-errormessage`.

### Names

- **Exports:** `applyEdits`, `cellValue`, `emptyValue`, and the types `TableEditDetails`, `TableEditReason`, `StandardSchemaV1`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=edit).
