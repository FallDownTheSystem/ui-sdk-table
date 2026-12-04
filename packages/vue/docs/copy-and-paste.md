# Copy and paste

Let a person copy cells as text, paste a block from a spreadsheet, and cut cells to move them.

A copy and a paste are how numbers travel between a table and a spreadsheet: a week of shipments into Excel for a chart, a column of new prices from a supplier, a guest list into empty rows. Control or Command with C works on any table with an active cell; give the table `editable` too for a paste, and `cellSelection` so a person copies a block.

```vue title="shipments.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

const rows = shallowRef<Region[]>([
	{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
	{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
	{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
	{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
	{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
])
const last = shallowRef('Nothing pasted yet.')

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

// A paste is one report with the reason `paste`, whatever its size.
function onCellEdit(edits: readonly CellEdit<Region>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.length} cells`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		aria-label="Shipments by week"
		@cell-edit="onCellEdit"
	/>
	<label class="sheet">
		Rows from a spreadsheet
		<textarea readonly rows="2" :value="sheetText" />
	</label>
	<p>Last report: {{ last }}</p>
</template>

<style scoped>
.sheet {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.sheet textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	tab-size: 8;
	inline-size: 14em;
	resize: none;
}
</style>
```

Drag from 120 under Week 1 to 90 under Week 2 and press Control or Command with C: a spreadsheet takes the four numbers. Then copy the text in the box, press West under Week 1 and paste: West and Central get two weeks each in one report with the reason paste.

## What it does

- **Copy.** Control or Command with C copies the selected cells as text, with tabs between cells and line breaks between rows, which every spreadsheet reads.
- **Paste.** Control or Command with V puts a block of such text into the cells from the first selected cell on; with `cellSelection`, the pasted cells become the range.
- **Cut.** In a sheet, Control or Command with X copies the cells and then empties them, so a cut and a paste in another place move a block.
- **All or nothing.** Each value passes the check of its column. One refusal stops the paste before any cell changes, and the table says why.
- **One report.** A paste, however large, is one report to the cell edit listener with the reason `paste`, and one step of the [history](./undo-and-redo.md).

## Use it

### Turn it on

Copy needs nothing: a table copies its active cell, or the range with [`cellSelection`](./cell-range.md). A paste needs cells that can be edited.

```ts
cellSelection: true,
editable: true,
```

`sheet` turns both on, and adds the cut key, Delete and the repeat of a block over a range ([The sheet options](./sheet-options.md)).

### Put the edits into your rows

The table never writes a row. A paste reaches `onCellEdit(edits, details)` as any edit does, with `details.reason` set to `paste`; `applyEdits` puts the values into your rows ([Editing](./cell-editing.md)).

```ts
onCellEdit: (edits, details) => {
	rows = applyEdits(rows, edits)
}
```

### Know what a copy holds

A copy holds the plain value of a cell, as the editor shows it, not the text of its format, so a paste into the same columns gives the same values. A group row gives an empty line. Without a range, a person who selected text on the page with the pointer copies that text, as on any page.

## Cut to move a block

In a sheet, Control or Command with X is a copy and then a clear with the reason `cut`: each cell gets the empty value of its column (`emptyValue`), with the check of the column. A paste in another place then reports the values there. A cell that cannot be edited keeps its value.

When a column refuses an empty value, nothing is cleared, and the text stays on the clipboard, as after a copy. Delete and Backspace on a cell clear the same way, with the reason `clear`.

```vue title="move.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Slot = { id: string; time: string; hall: string; garden: string }

const columns: ColumnDef<Slot>[] = [
	{ id: 'time', header: 'Time', editable: false },
	{ id: 'hall', header: 'Main hall' },
	{ id: 'garden', header: 'Garden room' },
]

const rows = shallowRef<Slot[]>([
	{ id: 's1', time: '09:00', hall: 'Opening', garden: '' },
	{ id: 's2', time: '10:00', hall: 'Kofi: Data', garden: '' },
	{ id: 's3', time: '11:00', hall: 'Ines: Design', garden: '' },
	{ id: 's4', time: '12:00', hall: 'Lunch', garden: 'Lunch' },
	{ id: 's5', time: '13:00', hall: '', garden: '' },
])
const log = shallowRef<string[]>([])

// A cut is a report with the reason `cut` that empties the cells; the paste after it is a second report.
function onCellEdit(edits: readonly CellEdit<Slot>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	log.value = [`${details.reason}: ${edits.length} cells`, ...log.value].slice(0, 3)
}
</script>

<template>
	<!-- `sheet` turns on the cut key, Delete, and the repeat of a block. -->
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		aria-label="Talks of the day"
		@cell-edit="onCellEdit"
	/>
	<ol aria-label="Reports" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
</template>

<style scoped>
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 4.8em;
}
</style>
```

Drag from Kofi: Data to Ines: Design and press Control or Command with X: the two talks leave the Main hall, and the log shows cut. Press the Garden room cell at 10:00 and paste: they land there, and the log shows paste.

## Paste one block over a range

A paste of one value fills every selected cell. In a sheet, a block that fits the range a whole number of times fills it too: copy two cells, select six, paste, and there are three copies.

Without a range, or when the block does not fit a whole number of times, the paste starts at the first selected cell and takes as much room as the block. A block that runs past the last row or column of the table is refused whole.

```vue title="repeat.vue"
<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Rota = { id: string; name: string; mon: string; tue: string; wed: string; thu: string }

const days = ['mon', 'tue', 'wed', 'thu'] as const
const columns: ColumnDef<Rota>[] = [
	{ id: 'name', header: 'Name', editable: false },
	...days.map((id) => ({ id, header: id[0]!.toUpperCase() + id.slice(1) })),
]

const rows = shallowRef<Rota[]>([
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Late', wed: 'Early', thu: 'Late' },
	{ id: 'tomas', name: 'Tomas', mon: '', tue: '', wed: '', thu: '' },
	{ id: 'maya', name: 'Maya', mon: '', tue: '', wed: '', thu: '' },
	{ id: 'leo', name: 'Leo', mon: 'Off', tue: 'Off', wed: 'Off', thu: 'Off' },
])
</script>

<template>
	<!-- In a sheet, a block that fits the selected cells a whole number of times fills them. -->
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		aria-label="Shift rota"
		@cell-edit="(edits: readonly CellEdit<Rota>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
```

Select Early and Late in Ada's row, copy, then drag from Tomas's Mon to Maya's Thu and paste: both rows get Early, Late, Early, Late.

## Refuse a paste whole

Each value of a paste goes through the `parse` and the `schema` of its column, as a typed value does ([Check a value](./cell-editing.md#check-a-value)). Half of a paste is worse than none: one refusal stops the paste before any cell changes, and a person hears which column refused which text. A listener that calls `details.cancel()` refuses the whole paste too.

A paste also does nothing when no cell under it can be edited, when the block is larger than the table from that cell on, or when a line with values would land on a group row or a detail row, which holds no values. A cell that cannot be edited inside the block is skipped and keeps its value.

```vue title="refusal.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Order = { id: string; item: string; qty: number }

// Any Standard Schema works: Zod, Valibot, ArkType. This one is written by hand.
const wholeQty: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) > 0
				? { value }
				: { issues: [{ message: 'A quantity is a whole number above zero.' }] },
	},
}

const columns: ColumnDef<Order>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'qty', header: 'Qty', format: 'integer', schema: wholeQty },
]

const rows = shallowRef<Order[]>([
	{ id: 'o1', item: 'Notebooks', qty: 10 },
	{ id: 'o2', item: 'Pens', qty: 40 },
	{ id: 'o3', item: 'Folders', qty: 12 },
])
const said = shallowRef('Nothing pasted yet.')

const controller = createTableController()

// The same text a person pastes with Control or Command with V.
function paste(text: string) {
	controller.selectCells({ rowId: 'o1', columnId: 'qty' })
	try {
		void controller.pasteCells(text)
		said.value = 'Pasted.'
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Paste quantities" class="buttons">
		<button type="button" @click="paste('20\n50\n15')">Paste 20, 50, 15</button>
		<button type="button" @click="paste('25\n-5\n30')">Paste 25, -5, 30</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Office order"
		@cell-edit="(edits: readonly CellEdit<Order>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p>{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
```

Press Paste 20, 50, 15: the three quantities change. Press Paste 25, -5, 30: no cell changes, and the line gives the reason, Qty refuses -5.

## Copy and paste from code

`copyCells()` returns the text of the selected cells, as a copy gives it; the app decides where it goes, for example `navigator.clipboard.writeText`. `pasteCells(text)` puts text in from the first selected cell on, as a paste does, and throws with the reason when a value is refused. `cutCells()` empties the cells and returns their text, and `clearCells()` empties them.

```ts
controller.selectCells({ rowId: 'g1', columnId: 'essay' }, { rowId: 'g3', columnId: 'exam' })
const text = controller.copyCells()
controller.selectCells({ rowId: 'g1', columnId: 'essay' })
controller.pasteCells(text)
```

A check that answers with a promise makes these methods return a promise.

```vue title="from-code.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Grade = { id: string; name: string; essay: number; exam: number }

const columns: ColumnDef<Grade>[] = [
	{ id: 'name', header: 'Student', editable: false },
	{ id: 'essay', header: 'Essay', format: 'integer' },
	{ id: 'exam', header: 'Exam', format: 'integer' },
]

const rows = shallowRef<Grade[]>([
	{ id: 'g1', name: 'Ada', essay: 72, exam: 81 },
	{ id: 'g2', name: 'Kofi', essay: 64, exam: 70 },
	{ id: 'g3', name: 'Ines', essay: 88, exam: 79 },
])
const text = shallowRef('')

const controller = createTableController()

// `copyCells` gives the text of a copy; the app decides where it goes.
function copyOut() {
	controller.selectCells({ rowId: 'g1', columnId: 'essay' }, { rowId: 'g3', columnId: 'exam' })
	text.value = controller.copyCells()
}

// `pasteCells` puts the text in from the first selected cell on, as Control or Command with V does.
function pasteIn() {
	controller.selectCells({ rowId: 'g1', columnId: 'essay' })
	void controller.pasteCells(text.value)
}
</script>

<template>
	<div role="toolbar" aria-label="Scores" class="buttons">
		<button type="button" @click="copyOut">Copy scores</button>
		<button type="button" :disabled="!text" @click="pasteIn">Paste scores</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Course grades"
		@cell-edit="(edits: readonly CellEdit<Grade>[]) => (rows = applyEdits(rows, edits))"
	/>
	<label class="text">
		Text of the copy
		<textarea v-model="text" rows="3" />
	</label>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.text {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.text textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	inline-size: 12em;
}
</style>
```

Press Copy scores: the box holds the six scores with tabs between them. Change 72 to 75 in the box and press Paste scores: Ada's essay becomes 75.

With [formulas](./sheet-formulas.md), a copy remembers the formulas of its cells: a paste of that same text pastes the formulas, moved to their new cells, and a cut moves them unmoved, once.

## What's read out

After a copy a screen reader hears "3 cells copied.", after a paste "3 cells changed.", after a cut "3 cells cut." and after a clear "3 cells cleared.". A refusal is read out at once: "Nothing was pasted. Qty refuses "-5": …". The messages `cellsCopied`, `cellsPasted`, `cellsCut`, `cellsCleared`, `pasteRefused`, `pasteNowhere`, `pasteTooLarge`, `pasteOverRow`, `clearRefused` and `clearNowhere` write your own sentences ([messages](./reference-messages.md)).

## Examples

### Import from Excel

Empty rows wait for a list from a spreadsheet. The Import button selects the first cell and calls `pasteCells` with the text of the box, so the guest list arrives in one report.

```vue title="import.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Contact = { id: string; name: string; city: string; seats: number | null }

const columns: ColumnDef<Contact>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'city', header: 'City' },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

// Empty rows with stable ids wait for the import.
const rows = shallowRef<Contact[]>(
	['c1', 'c2', 'c3', 'c4', 'c5'].map((id) => ({ id, name: '', city: '', seats: null })),
)
const text = shallowRef('Ada Lovell\tLondon\t2\nTomas Ruiz\tMadrid\t1\nMaya Chen\tToronto\t3')
const said = shallowRef('')

const controller = createTableController()

function load() {
	controller.selectCells({ rowId: 'c1', columnId: 'name' })
	try {
		void controller.pasteCells(text.value.trim())
		said.value = ''
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<label class="text">
		Rows copied from Excel
		<textarea v-model="text" rows="4" />
	</label>
	<div><button type="button" @click="load">Import</button></div>
	<p v-if="said">{{ said }}</p>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Guest list"
		@cell-edit="(edits: readonly CellEdit<Contact>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
.text {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.text textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	tab-size: 12;
	max-inline-size: 28em;
}
</style>
```

Press Import: three guests fill the first rows, with their city and seats. Add two more lines in the box and press Import again: five rows are full. Add a sixth and the paste is refused whole, because the table has five rows.

### Supplier price list

A supplier writes prices as € 4,20. The `parse` of the column reads that text, so a person pastes the list as it came.

```vue title="prices.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Price = { id: string; product: string; price: number }

// A supplier writes "€ 4,20". The `parse` of the column reads that, so a paste of the list works.
const euros = (text: string): number => Number(text.replace(/[€\s]/g, '').replace(',', '.'))

const columns: ColumnDef<Price>[] = [
	{ id: 'product', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'currency',
		formatOptions: { currency: 'EUR' },
		parse: euros,
	},
]

const rows = shallowRef<Price[]>([
	{ id: 'p1', product: 'Oat milk', price: 1.9 },
	{ id: 'p2', product: 'Rye bread', price: 3.4 },
	{ id: 'p3', product: 'Olive oil', price: 8.5 },
	{ id: 'p4', product: 'Lentils', price: 2.1 },
])
const list = '€ 2,05\n€ 3,60\n€ 8,90\n€ 2,25'
const last = shallowRef('')

function onCellEdit(edits: readonly CellEdit<Price>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.map((edit) => edit.row.product).join(', ')}`
}
</script>

<template>
	<label class="list">
		New prices from the supplier
		<textarea readonly rows="4" :value="list" />
	</label>
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		locale="en-US"
		aria-label="Price list"
		@cell-edit="onCellEdit"
	/>
	<p v-if="last">Last report: {{ last }}</p>
</template>

<style scoped>
.list {
	display: grid;
	gap: 4px;
	font-size: 13px;
}
.list textarea {
	font:
		13px/1.5 ui-monospace,
		monospace;
	inline-size: 10em;
	resize: none;
}
</style>
```

Copy the four prices in the box, press the price of Oat milk and paste: the four prices change at once, and the line says paste with the four products.

## Keyboard

| Key | What it does |
| --- | --- |
| Control or Command with C | Copies the selected cells, or the active cell |
| Control or Command with V | Pastes from the first selected cell on |
| Control or Command with X | Cuts: the text of a copy, then a clear (reason `cut`). With `sheet` |
| Delete, Backspace on a cell | Empties the selected cells (reason `clear`). With `sheet` |

Inside an open editor or a control in a cell, the keys are the field's.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `editable` | Lets a paste give cells values. A column can say otherwise |
| `cellSelection` | Lets a person select a block to copy or paste over |
| `sheet` | Adds the cut key, Delete and Backspace, and the repeat of a block over a range |
| `onCellEdit(edits, details)` | Gets a paste with the reason `paste`, a cut with `cut`, a clear with `clear` |

### Methods

| Method | What it does |
| --- | --- |
| `copyCells()` | The text of the selected cells, with tabs between cells and line breaks between rows |
| `pasteCells(text)` | Puts text into the cells from the first selected cell on. Throws with the reason when a value is refused |
| `cutCells()` | Empties the selected cells and returns their text |
| `clearCells()` | Empties the selected cells, each with the empty value of its column |

### Names

- **Exports:** `applyEdits`, `emptyValue`, and the types `TableEditDetails`, `TableEditReason`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).
