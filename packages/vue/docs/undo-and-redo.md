# Undo and redo

Let a person take a change back with Control+Z and put it on again with Control+Y.

Use it in any table that a person edits: a price list, a shift plan, a grade book. It needs no code in the owner beyond `applyEdits`. Turn it on with `history`, or with `sheet`.

```vue title="undo.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Room = { id: string; room: string; seats: number }

const columns: ColumnDef<Room>[] = [
	{ id: 'room', header: 'Room', editable: false },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const rows = shallowRef<Room[]>([
	{ id: 'r1', room: 'Oak', seats: 8 },
	{ id: 'r2', room: 'Pine', seats: 12 },
	{ id: 'r3', room: 'Birch', seats: 4 },
])
const last = shallowRef('Nothing yet.')

const controller = createTableController()
const view = useTableView(controller)
// The steps are no state of the view, so they are read again when the view changes.
const steps = computed(() => {
	if (!view.value) return ''
	const { entries, position } = controller.getHistory()
	return `Step ${position} of ${entries.length}`
})

// An undo comes as an edit with the reason `undo`: `applyEdits` needs no other code for it.
function onCellEdit(edits: readonly CellEdit<Room>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.map((edit) => `${edit.row.room} ${edit.value}`).join(', ')}`
}

function addSeat() {
	for (const row of rows.value) controller.editCell(row.id, 'seats', row.seats + 1)
}
</script>

<template>
	<div>
		<Button @click="addSeat">Add a seat</Button>
		<Button :disabled="!view?.canUndo" @click="controller.undo()">Undo</Button>
		<Button :disabled="!view?.canRedo" @click="controller.redo()">Redo</Button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		history
		aria-label="Meeting rooms"
		@cell-edit="onCellEdit"
	/>
	<p role="status">{{ steps }}. Last report: {{ last }}</p>
</template>
```

Press Add a seat to give each room one more seat. Press Undo three times to restore the original counts, then Redo to repeat the first change.

## What it does

- **Keys.** Control or Command with Z takes the last change back on a cell; with Y or Shift+Z it puts it on again.
- **Steps.** One report that no listener refused is one step: an edit, a paste, a cut, a clear, a fill, an `editCell`, a change of formats.
- **Reports.** An undo reaches the owner as an edit with the reason `undo`, so the code that takes edits takes undos too.
- **Rows that moved.** An undo finds its rows by id, also after a sort, and scrolls to a row far away in a row window.
- **Announcements.** A screen reader hears how many cells changed back, and why when nothing did.

## Use it

### Turn it on

`history` on the table, or `sheet`. The default limits are `{ limit: 100, maxCells: 100000 }`; pass an object as `history` to change them.

```ts
editable: true,
history: true,
```

### Put the old values into your rows

An undo is a report to the cell edit listener with the reason `undo` (a redo: `redo`), with the old values as `value`. An owner that puts edits into its rows with `applyEdits` needs no code for undo. Rows need stable ids.

```ts
onCellEdit: (edits, details) => {
	// details.reason is 'undo' or 'redo' for a step of the history
	rows = applyEdits(rows, edits)
}
```

### Show buttons

The view has `canUndo` and `canRedo` for the buttons, and `controller.undo()` and `controller.redo()` do what the keys do.

## Undo with the keys

The keys act on a cell only. Typing in an open editor is no step; there, and in a control inside a cell, Control+Z is the text field's. Sort, filter, column moves and selection are not in the history.

```vue title="keys.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Item = { id: string; item: string; qty: number; note: string }

const columns: ColumnDef<Item>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'note', header: 'Note' },
]

const rows = shallowRef<Item[]>([
	{ id: 'i1', item: 'Tents', qty: 4, note: 'Two-person' },
	{ id: 'i2', item: 'Stoves', qty: 2, note: '' },
	{ id: 'i3', item: 'Lanterns', qty: 6, note: 'Spare batteries' },
])
const last = shallowRef('none yet')

function onCellEdit(edits: readonly CellEdit<Item>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}, ${edits.length} ${edits.length === 1 ? 'cell' : 'cells'}`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		history
		aria-label="Camp kit"
		@cell-edit="onCellEdit"
	/>
	<p>Last report: {{ last }}</p>
</template>
```

Press 4 under Qty, type 5 and press Enter. Press Control or Command with Z: Tents has 4 again, and the line says undo, 1 cell. Press Control or Command with Y: 5 comes back, with the reason redo.

## How an undo reaches the owner

- `details.cancel()` refuses an undo as it refuses an edit, and the step stays. The table says so.
- An undo runs no `parse` and no schema. It puts back what the data held.
- A cell whose row or column left the table is skipped and counted in the announcement. A step with no cell left is dropped.
- An undo of a row that the sort moved finds the row. An undo of a row far away in a row window scrolls to it.
- While a check of a slow server runs, a key does nothing and `undo()` throws. The step is there after the answer.

`undo` and `redo` throw with the reason: no history, nothing to undo, a refused report, a check that runs.

```vue title="refused.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Invoice = { id: string; client: string; amount: number }

const columns: ColumnDef<Invoice>[] = [
	{ id: 'client', header: 'Client', editable: false },
	{ id: 'amount', header: 'Amount', format: 'integer' },
]

const rows = shallowRef<Invoice[]>([
	{ id: 'v1', client: 'Harbor Books', amount: 1200 },
	{ id: 'v2', client: 'Lumen Studio', amount: 860 },
])
const sent = shallowRef(false)
const said = shallowRef('')

const controller = createTableController()
const view = useTableView(controller)

// Once the invoices are sent, an undo is refused: the step stays, and `undo` throws.
function onCellEdit(edits: readonly CellEdit<Invoice>[], details: TableEditDetails) {
	if (details.reason === 'undo' && sent.value) return details.cancel()
	rows.value = applyEdits(rows.value, edits)
}

function undo() {
	try {
		controller.undo()
		said.value = ''
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Invoices" class="buttons">
		<button type="button" @click="controller.editCell('v1', 'amount', 1500)">Raise Harbor</button>
		<button type="button" :aria-pressed="sent" @click="sent = !sent">Sent</button>
		<button type="button" :disabled="!view?.canUndo" @click="undo">Undo</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		history
		aria-label="Invoices"
		@cell-edit="onCellEdit"
	/>
	<p v-if="said">{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.buttons [aria-pressed='true'] {
	font-weight: 600;
}
</style>
```

Press Raise Harbor: the amount becomes 1,500. Press Sent, then Undo: the amount stays, and the line says that the change was not taken back. Press Sent again and Undo: 1,200 comes back.

## Read the steps

`controller.getHistory()` returns `{ entries, position }`, oldest first. Each entry has `id`, `reason`, `source`, `cells` (how many cells got a new value), `formats` and `formulas` (whether the step changed them). `position` is how many steps are applied: `undo` takes back the last of those.

```ts
const { entries, position } = controller.getHistory()
```

The steps are no state of the view; read them again when the view changes.

```vue title="steps.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Shift = { id: string; name: string; mon: string; tue: string; wed: string }

const columns: ColumnDef<Shift>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
]

const rows = shallowRef<Shift[]>([
	{ id: 'h1', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Late' },
	{ id: 'h2', name: 'Leo', mon: 'Late', tue: '', wed: '' },
	{ id: 'h3', name: 'Maya', mon: '', tue: 'Late', wed: 'Early' },
])

const controller = createTableController()
const view = useTableView(controller)
// The steps are no state of the view, so they are read again when the view changes.
const history = computed(() => (view.value ? controller.getHistory() : undefined))
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		aria-label="Shift plan"
		@cell-edit="(edits: readonly CellEdit<Shift>[]) => (rows = applyEdits(rows, edits))"
	/>
	<ol v-if="history?.entries.length" aria-label="Steps" class="steps">
		<li
			v-for="(entry, index) in history.entries"
			:key="entry.id"
			:data-undone="index >= history.position ? '' : undefined"
		>
			{{ entry.reason }} by {{ entry.source }}, {{ entry.cells }}
			{{ entry.cells === 1 ? 'cell' : 'cells' }}
		</li>
	</ol>
	<p v-else>No steps yet.</p>
</template>

<style scoped>
.steps {
	margin: 0;
	padding-inline-start: 1.5rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
}
.steps [data-undone] {
	opacity: 0.5;
	text-decoration: line-through;
}
</style>
```

Select Ada's Tue and Wed and press Delete, then press Maya's Mon, type Early and press Enter: the list shows clear with 2 cells and enter-key with 1 cell. Press Control or Command with Z: the last step is struck through.

## Limits

A step with more cells than `maxCells` empties the history, and the table says so. Past `limit` steps, the oldest go first.

```ts
history: { limit: 3 }
```

```vue title="limits.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Score = { id: string; player: string; points: number }

const columns: ColumnDef<Score>[] = [
	{ id: 'player', header: 'Player', editable: false },
	{ id: 'points', header: 'Points', format: 'integer' },
]

const rows = shallowRef<Score[]>([
	{ id: 'p1', player: 'Kofi', points: 0 },
	{ id: 'p2', player: 'Ines', points: 0 },
])

const controller = createTableController()
const view = useTableView(controller)
const kept = computed(() => (view.value ? controller.getHistory().entries.length : 0))

function score(id: string) {
	const row = rows.value.find((item) => item.id === id)
	if (row) void controller.editCell(id, 'points', row.points + 1)
}
</script>

<template>
	<div role="toolbar" aria-label="Score" class="buttons">
		<button type="button" @click="score('p1')">Point for Kofi</button>
		<button type="button" @click="score('p2')">Point for Ines</button>
		<button type="button" :disabled="!view?.canUndo" @click="controller.undo()">Undo</button>
	</div>
	<!-- Three steps at most: an older one goes when a new one comes. -->
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		:history="{ limit: 3 }"
		aria-label="Scoreboard"
		@cell-edit="(edits: readonly CellEdit<Score>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p>{{ kept }} of 3 steps kept.</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
```

Press Point for Kofi four times: the line says 3 of 3 steps kept. Press Undo three times: Kofi is back at 1, and the first point cannot be taken back.

## Another document

Call `controller.clearHistory()` when the rows become another document. With `manualPage`, another page, sort or filter empties the history, and with `hasMore` another sort, filter or grouping does.

## What's read out

After an undo a screen reader hears "1 cell changed back.", after a redo "1 cell changed again.", with the cells that are not in the table any more or not in view. A key with nothing to undo is silent. The messages `undone`, `redone`, `undoRefused`, `nothingToUndo`, `nothingToRedo`, `historyBusy` and `historyTooLarge` write your own sentences ([messages](./reference-messages.md)).

## Examples

### Trip budgets

Two budgets in one table. Switching the budget calls `clearHistory`, so an undo never reaches into the budget before.

```vue title="documents.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Cost = { id: string; item: string; amount: number }

const columns: ColumnDef<Cost>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'amount', header: 'Amount', format: 'integer' },
]

const budgets: Record<string, Cost[]> = {
	Lisbon: [
		{ id: 'l1', item: 'Flights', amount: 640 },
		{ id: 'l2', item: 'Hotel', amount: 900 },
		{ id: 'l3', item: 'Meals', amount: 300 },
	],
	Oslo: [
		{ id: 'o1', item: 'Train', amount: 220 },
		{ id: 'o2', item: 'Cabin', amount: 1100 },
		{ id: 'o3', item: 'Meals', amount: 420 },
	],
}
const trip = shallowRef('Lisbon')
const rows = shallowRef<Cost[]>(budgets.Lisbon ?? [])

const controller = createTableController()
const view = useTableView(controller)

// Other rows are another document: an undo must not reach into the budget before.
function open(name: string) {
	if (trip.value === name) return
	budgets[trip.value] = rows.value
	trip.value = name
	rows.value = budgets[name] ?? []
	controller.clearHistory()
}
</script>

<template>
	<div role="toolbar" aria-label="Budget" class="buttons">
		<button type="button" :aria-pressed="trip === 'Lisbon'" @click="open('Lisbon')">Lisbon</button>
		<button type="button" :aria-pressed="trip === 'Oslo'" @click="open('Oslo')">Oslo</button>
		<button type="button" :disabled="!view?.canUndo" @click="controller.undo()">Undo</button>
		<button type="button" :disabled="!view?.canRedo" @click="controller.redo()">Redo</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		:aria-label="`Trip budget, ${trip}`"
		@cell-edit="(edits: readonly CellEdit<Cost>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
.buttons [aria-pressed='true'] {
	font-weight: 600;
}
</style>
```

Press 900 under Amount for Hotel, type 950 and press Enter, then press Oslo: Undo is off, because the history is empty. Type a new amount for Cabin, press Enter, then Undo: only Cabin goes back.

### Grade book

A sheet where every kind of change is one step: an edit, Delete over a range, a paste, a fill.

```vue title="gradebook.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Mark = {
	id: string
	name: string
	quiz: number | null
	lab: number | null
	final: number | null
}

const columns: ColumnDef<Mark>[] = [
	{ id: 'name', header: 'Student', editable: false },
	{ id: 'quiz', header: 'Quiz', format: 'integer' },
	{ id: 'lab', header: 'Lab', format: 'integer' },
	{ id: 'final', header: 'Final', format: 'integer' },
]

const rows = shallowRef<Mark[]>([
	{ id: 'm1', name: 'Ada', quiz: 8, lab: 17, final: 74 },
	{ id: 'm2', name: 'Kofi', quiz: 6, lab: 15, final: 68 },
	{ id: 'm3', name: 'Ines', quiz: 9, lab: 19, final: 88 },
	{ id: 'm4', name: 'Tomas', quiz: 7, lab: 12, final: 61 },
])

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Edit" class="buttons">
		<button type="button" :disabled="!view?.canUndo" @click="controller.undo()">Undo</button>
		<button type="button" :disabled="!view?.canRedo" @click="controller.redo()">Redo</button>
	</div>
	<!-- With `sheet`, Delete, a cut, a paste and a fill are each one step. -->
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		aria-label="Grade book"
		@cell-edit="(edits: readonly CellEdit<Mark>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
```

Drag from Ada's Quiz to Tomas's Lab and press Delete: eight cells empty. Press Undo: all eight come back in one step. Press Redo to empty them again.

## Keyboard

| Key | On a cell, with `history` |
| --- | --- |
| Control or Command with Z | Undo |
| Control or Command with Y, or with Shift+Z | Redo |

The keys act on a cell only. In the editor and in a control inside a cell, Control+Z is the field's.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `history` | Turns undo and redo on. `true`, or `{ limit, maxCells }`. Defaults to `sheet` |
| `onCellEdit(edits, details)` | Gets an undo with the reason `undo` and a redo with `redo` |

### Methods

| Method | What it does |
| --- | --- |
| `undo()` | Takes the last step back. Throws with the reason |
| `redo()` | Puts the step on again that `undo` took back last |
| `clearHistory()` | Forgets every step |
| `getHistory()` | `{ entries, position }` |

### View

| Field | What it holds |
| --- | --- |
| `canUndo` | Whether `undo` has a step to take back |
| `canRedo` | Whether `redo` has a step to bring back |

### Names

- **Types:** `TableStepReason`, `TableHistoryOptions`, `HistoryEntry`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).
