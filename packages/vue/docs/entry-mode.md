# Entry mode

Turn the table into a form for many cells at once, with Save and Cancel: a person moves with Tab and types.

The entry mode is for a table that a person fills in as a whole: the hours of a timesheet, the lines of an order, the numbers of a stock count. Turn it on and off with `entry` from your own Edit button; while it is on, cells can be edited as with `editable`, unless `editable` is false or a column says otherwise. Checks, reports and your own editors work as on [Editing](./cell-editing.md).

```vue title="entry.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	Table,
	useEditDraft,
	type CellAttrsContext,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Shift = { id: string; person: string; day: string; hours: number; note: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'person', header: 'Person', editable: false },
	{ id: 'day', header: 'Day' },
	{ id: 'hours', header: 'Hours', format: 'decimal', numberKeyboard: true },
	{ id: 'note', header: 'Note' },
]

// The rows are yours. The draft holds the edits until Save.
const rows = shallowRef<Shift[]>([
	{ id: 's1', person: 'Kofi', day: 'Monday', hours: 8, note: '' },
	{ id: 's2', person: 'Ines', day: 'Tuesday', hours: 6.5, note: 'Late start' },
	{ id: 's3', person: 'Tomas', day: 'Friday', hours: 4, note: '' },
])
const draft = useEditDraft(rows)
const editing = shallowRef(false)
const last = shallowRef('Nothing saved yet.')

function save() {
	const edits = draft.save()
	rows.value = applyEdits(rows.value, edits)
	last.value = `Saved ${edits.length} ${edits.length === 1 ? 'cell' : 'cells'}.`
	editing.value = false
}

function cancel() {
	draft.cancel()
	editing.value = false
}

// A cell whose value differs from your rows gets a mark of its own.
const cellAttrs = (context: CellAttrsContext<Shift>) =>
	context.kind === 'cell' && draft.changed(context.node.id, context.column.id)
		? { class: 'changed' }
		: undefined
</script>

<template>
	<div>
		<Button v-if="!editing" @click="editing = true">Edit</Button>
		<template v-else>
			<Button @click="save">Save</Button>
			<Button @click="cancel">Cancel</Button>
			<span>{{ draft.count.value }} changed</span>
		</template>
	</div>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		:entry="editing"
		:cell-attrs="cellAttrs"
		aria-label="Shifts"
		@cell-edit="draft.onCellEdit"
	/>
	<p role="status">{{ last }}</p>
</template>

<style scoped>
/* In the entry mode, the cells that take input show it. */
:deep([data-entry] td[data-editable]) {
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}

:deep(td.changed) {
	background: light-dark(#fef9c3, #453817);
}
</style>
```

Press Edit, then press a day: its editor opens. Type Sunday and press Tab: the day is saved and focus goes to the hours, where typing 7 replaces the value. Press Tab, then Save. Cancel puts every cell back.

## What it does

- **Tab and Shift+Tab** on a cell and in the editor go to the next and the previous cell that can be edited, in reading order and across the rows. They pass over a cell that cannot be edited, a group row and a column that leads.
- **No trap.** From the last such cell Tab leaves the table, and from the first Shift+Tab: the table is never a trap. Inside a selected range of more than one cell, Tab walks the range.
- **One press** on a cell that can be edited opens its editor. A press with Shift, Control, Command or Alt, and a drag, keep their meaning, also with `cellSelection`.
- **A character** on a cell replaces its value, and Tab, Enter or a press elsewhere saves it, as without the mode.
- **An attribute.** The root has `data-entry`, so a style can show which cells take input.
- **A draft.** The table still never writes a row: your draft holds the edits until Save, and Cancel drops them.

## Use it

### Turn it on

Pass `entry` while the person edits, for example from an Edit button. `editable` defaults to it, so no other option is needed.

```ts
entry: editing
```

### Keep a draft

Keep a draft when the app needs Save and Cancel: display the rows with pending edits applied, commit them on Save, and discard them on Cancel. The example above shows how to keep this state in your framework. If the table accepts formulas, draft `cellFormulas` alongside the values so cancelling restores both.

`useEditDraft(rows, { getRowId?, formulas? })` holds the edits until a person saves them. It never changes one of your row objects. It reads the top level of your rows only, as `applyEdits` does, and finds a row by `getRowId`, else by its `id`, else by its place: pass the `getRowId` of the table when it has one.

- `rows` is the list to pass to the table: your rows, with the values of the draft in new objects.
- `onCellEdit` is the `@cell-edit` listener. It takes every report: an edit, a paste, a fill, a clear and an undo. For an edit of a row that it cannot find, such as a child row of a tree, it throws with the row id, and takes nothing of that report.

```ts
const draft = useEditDraft(rows)
// <Table :rows="draft.rows.value" :entry="editing" @cell-edit="draft.onCellEdit" />
```

### Show which cells take input

Style the cells that can be edited while the mode is on:

```css
[data-entry] [data-editable] {
	box-shadow: inset 0 -1px 0 slategray;
	cursor: text;
}
```

## Tab only to cells that take input

A column with `editable: false`, a computed column and a cell whose row says no through an `editable` function are skipped by Tab, so a person types only where a value goes.

```vue title="tab-order.vue"
<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Room = {
	id: string
	room: string
	width: number
	length: number
	floor: string
	laid: boolean
}

// Area is computed and cannot be edited, so Tab passes over it.
const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'width', header: 'Width (m)', format: 'decimal', numberKeyboard: true },
	{ id: 'length', header: 'Length (m)', format: 'decimal', numberKeyboard: true },
	{
		id: 'area',
		header: 'Area (m²)',
		format: 'decimal',
		value: (row) => row.width * row.length,
		editable: false,
	},
	// A floor that is laid already stays: a function of the row says no.
	{ id: 'floor', header: 'Floor', editable: (row) => !row.laid },
]

const rows = shallowRef<Room[]>([
	{ id: 'kitchen', room: 'Kitchen', width: 3.2, length: 4, floor: 'Oak', laid: false },
	{ id: 'hall', room: 'Hall', width: 1.4, length: 6.5, floor: 'Tile', laid: true },
	{ id: 'study', room: 'Study', width: 2.8, length: 3, floor: 'Carpet', laid: false },
])
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		entry
		locale="en-US"
		aria-label="Room sizes"
		@cell-edit="(edits: readonly CellEdit<Room>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
:deep([data-entry] td[data-editable]) {
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}
:deep(td:focus-visible) {
	outline: 2px solid light-dark(#2563eb, #7b93f0);
	outline-offset: -2px;
}
</style>
```

Press the width of Kitchen, then press Tab five times: focus goes to its length and its floor, past Area, which is computed, then to the width and the length of Hall. Hall's floor is laid already, so the last Tab goes to the width of Study.

## Mark what changed

Your draft knows which cells differ from your rows. Give those cells a mark through `cellAttrs`, and show how many there are.

`count` is how many cells differ from your rows, and `changed(rowId, columnId)` says whether one does, for a mark through `cellAttrs`. A cell set back to its first value no longer differs.

```vue title="changes.vue"
<script setup lang="ts">
import { Table, useEditDraft, type CellAttrsContext, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Grade = { id: string; student: string; math: number; science: number; art: number }

const columns: ColumnDef<Grade>[] = [
	{ id: 'student', header: 'Student', editable: false },
	{ id: 'math', header: 'Math', format: 'integer', numberKeyboard: true },
	{ id: 'science', header: 'Science', format: 'integer', numberKeyboard: true },
	{ id: 'art', header: 'Art', format: 'integer', numberKeyboard: true },
]

const rows = shallowRef<Grade[]>([
	{ id: 'ada', student: 'Ada', math: 78, science: 85, art: 92 },
	{ id: 'kofi', student: 'Kofi', math: 88, science: 71, art: 64 },
	{ id: 'maya', student: 'Maya', math: 95, science: 90, art: 81 },
	{ id: 'tomas', student: 'Tomas', math: 62, science: 77, art: 88 },
])
const draft = useEditDraft(rows)

// `changed` compares with your rows: a cell set back to its first value loses the mark.
const cellAttrs = (context: CellAttrsContext<Grade>) =>
	context.kind === 'cell' && draft.changed(context.node.id, context.column.id)
		? { class: 'changed' }
		: undefined
</script>

<template>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		:cell-attrs="cellAttrs"
		entry
		aria-label="Grades"
		@cell-edit="draft.onCellEdit"
	/>
	<p class="count">{{ draft.count.value }} changed</p>
</template>

<style scoped>
:deep(td.changed) {
	background: light-dark(#fef9c3, #453817);
	box-shadow: inset 3px 0 0 #ca8a04;
}
.count {
	font-variant-numeric: tabular-nums;
}
</style>
```

Press Ada's Math score, select its text, type 90 and press Enter: the cell is marked and the line says 1 changed. Change it back to 78: the mark goes and the line says 0 changed.

## Save or cancel

Save gives the edits against your rows, one for each cell that differs; put them in with `applyEdits` or send them to your server. Cancel empties the draft, and every cell shows your rows again.

- `save()` gives the edits against your rows, one for each cell that differs, and empties the draft: pass them to `applyEdits`, or to your server. `cancel()` empties the draft.
- **New rows while a draft is open:** the draft is kept by row id and column id and stays over the new rows. A cell whose new value is the value of the draft no longer differs, and a cell of a row that is gone counts no more and is not saved.

```vue title="cancel.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { applyEdits, Table, useEditDraft, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Fare = { id: string; route: string; adult: number; child: number }

const columns: ColumnDef<Fare>[] = [
	{ id: 'route', header: 'Route', editable: false },
	{ id: 'adult', header: 'Adult', format: 'decimal', numberKeyboard: true },
	{ id: 'child', header: 'Child', format: 'decimal', numberKeyboard: true },
]

const rows = shallowRef<Fare[]>([
	{ id: 'r1', route: 'Lisbon to Porto', adult: 24.5, child: 12 },
	{ id: 'r2', route: 'Lyon to Geneva', adult: 31, child: 15.5 },
	{ id: 'r3', route: 'Accra to Kumasi', adult: 18, child: 9 },
])
const draft = useEditDraft(rows)
const saved = shallowRef<CellEdit<Fare>[]>([])

function save() {
	// One edit for each cell that differs from your rows, against your rows.
	const edits = draft.save()
	rows.value = applyEdits(rows.value, edits)
	saved.value = edits
}
</script>

<template>
	<div class="actions">
		<Button @click="save">Save</Button>
		<Button @click="draft.cancel()">Cancel</Button>
	</div>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		entry
		locale="en-US"
		aria-label="Fares"
		@cell-edit="draft.onCellEdit"
	/>
	<ul aria-label="Last save" class="log">
		<li v-for="edit in saved" :key="`${edit.rowId}/${edit.columnId}`">
			{{ edit.row.route }}, {{ edit.column.header }}: {{ edit.previous }} to {{ edit.value }}
		</li>
		<li v-if="saved.length === 0">Nothing saved yet.</li>
	</ul>
</template>

<style scoped>
.actions {
	display: flex;
	gap: 8px;
	margin-block-end: 8px;
}
.log {
	margin: 8px 0 0;
	padding-inline-start: 1.25rem;
	font-size: 13px;
}
</style>
```

Change the adult fares of two routes, then press Cancel: both come back. Change the child fare of Lyon to Geneva to 16 and press Save: the list under the table shows that one edit, from 15.5 to 16.

## Draft formulas too

With [formulas](./sheet-formulas.md), the draft holds the formulas of the cells with their values, so Cancel restores both.

Pass your formulas as `useEditDraft(rows, { formulas })` (a ref of your `CellFormulas`), give the table `:cell-formulas="draft.formulas.value"` and `@cell-formulas-change="draft.onCellFormulasChange"`. The draft then holds the formulas with the values, both layers of `cellFormulas`: a formula of a cell and a formula of a column wait for Save, and your formulas do not change before it. `changed` is true also for a cell whose formula differs and whose value does not, `count` counts such a cell once and adds each column whose formula differs, and `changedColumn(columnId)` marks such a column. `save()` gives an edit with `formula` (a text, or `null` for one that went) for each cell whose formula differs, and `saved.formulas`, the formulas to keep: store them as your `cellFormulas`. `cancel()` drops the values and the formulas together. The cells that a changed cell recalculates come through `@cell-edit` and wait in the draft as well. A formula that you pass meanwhile shows where the draft has none, and one that you now hold as the draft does no longer differs.

```ts
const draft = useEditDraft(rows, { formulas })
function save() {
	const saved = draft.save()
	rows.value = applyEdits(rows.value, saved)
	formulas.value = saved.formulas ?? {}
}
```

## Examples

### Order form

An order whose quantities and notes a person changes in one go. The total reads the draft, so it follows each edit before Save, and Discard puts the order back.

```vue title="order.vue"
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
```

Press Edit order, then press the quantity of Notebooks A5, select its text, type 25 and press Tab: the total grows at once and focus goes to the note. Press Discard: the quantity and the total come back.

### Stock count

A count of a shelf: only Counted takes input, so Tab walks down that column, row by row, and a gap below zero turns red.

```vue title="stock-count.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	Table,
	useEditDraft,
	type CellAttrsContext,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Shelf = { id: string; item: string; expected: number; counted: number | null }

// Only Counted takes input, so Tab walks down that column, row by row.
const columns: ColumnDef<Shelf>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'expected', header: 'Expected', format: 'integer', editable: false },
	{ id: 'counted', header: 'Counted', format: 'integer', numberKeyboard: true },
	{
		id: 'gap',
		header: 'Gap',
		format: 'integer',
		editable: false,
		value: (row) => (row.counted === null ? null : row.counted - row.expected),
	},
]

const rows = shallowRef<Shelf[]>([
	{ id: 'a1', item: 'Copy paper, box', expected: 40, counted: null },
	{ id: 'a2', item: 'Toner, black', expected: 12, counted: null },
	{ id: 'a3', item: 'Staples, 5000', expected: 25, counted: null },
	{ id: 'a4', item: 'Whiteboard pens', expected: 60, counted: null },
	{ id: 'a5', item: 'Sticky notes', expected: 80, counted: null },
])
const draft = useEditDraft(rows)
const last = shallowRef('Count the shelf, then submit.')

function submit() {
	const edits = draft.save()
	rows.value = applyEdits(rows.value, edits)
	last.value = `Submitted ${edits.length} ${edits.length === 1 ? 'count' : 'counts'}.`
}

const cellAttrs = (context: CellAttrsContext<Shelf>) =>
	context.kind === 'cell' && context.column.id === 'gap' && Number(context.value) < 0
		? { class: 'short' }
		: undefined
</script>

<template>
	<Table
		:rows="draft.rows.value"
		:columns="columns"
		:cell-attrs="cellAttrs"
		entry
		aria-label="Stock count"
		@cell-edit="draft.onCellEdit"
	/>
	<div class="actions">
		<Button :disabled="draft.count.value === 0" @click="submit"
			>Submit {{ draft.count.value }}</Button
		>
		<span role="status">{{ last }}</span>
	</div>
</template>

<style scoped>
:deep([data-entry] td[data-editable]) {
	background: light-dark(#f8fafc, #262625);
	box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
	cursor: text;
}
:deep(td.short) {
	color: light-dark(#b91c1c, #ec7a72);
	font-weight: 600;
}
.actions {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-block-start: 8px;
}
</style>
```

Press the Counted cell of Copy paper, type 38 and press Tab: the gap shows -2 in red and focus goes to the count of Toner. Type 12, press Tab, then press Submit 2: the line says Submitted 2 counts.

## Keyboard

| Key | In the entry mode |
| --- | --- |
| Tab on a cell or in the editor | Goes to the next cell that can be edited, across the rows; the editor saves first. From the last one, leaves the table |
| Shift+Tab | The same, to the cell before. From the first one, leaves the table |
| A press on a cell | Opens its editor. With Shift, Control, Command or Alt, or in a drag, it keeps its meaning |
| A character | Replaces the value of the cell |
| Tab inside a range of more than one cell | Walks the range |

The other keys of the editor work as on [Editing](./cell-editing.md#keyboard).

## API reference

### Options

| Option | What it does |
| --- | --- |
| `entry` | Turns the mode on. Defaults to false |
| `editable` | Defaults to `entry`, so cells can be edited while it is on. `false` keeps them closed |

### Attributes

- `data-entry` on the root in the entry mode.
- `data-editable` on a cell that can be edited.

### Names

- **Draft helper:** `useEditDraft`, `EditDraft`, `EditDraftOptions`, `EditDraftSave`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=edit).
