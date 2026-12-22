# Column resize

Let a person change the width of a column by dragging the edge of its header, or with the keyboard.

Resizing is how a person makes room for what they read: a long title in a reading list, a message in a log, a name that a narrow column cuts. Turn it on with `resizable`.

```vue title="widths.vue"
<script setup lang="ts">
import { Table, type ColumnDef, type ColumnWidths } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Book = { id: string; title: string; author: string; year: number; pages: number }

const columns: ColumnDef<Book>[] = [
	{ id: 'title', header: 'Title', width: 200 },
	{ id: 'author', header: 'Author', width: 150 },
	{ id: 'year', header: 'Year', width: 80 },
	{ id: 'pages', header: 'Pages', width: 80, format: 'integer' },
]

const books: Book[] = [
	{
		id: 'b1',
		title: 'The Left Hand of Darkness',
		author: 'Ursula K. Le Guin',
		year: 1969,
		pages: 304,
	},
	{ id: 'b2', title: 'Beloved', author: 'Toni Morrison', year: 1987, pages: 324 },
	{ id: 'b3', title: 'The Remains of the Day', author: 'Kazuo Ishiguro', year: 1989, pages: 258 },
	{ id: 'b4', title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272 },
]

// Empty until a person resizes a column: then it holds every width.
const widths = shallowRef<ColumnWidths>({})
</script>

<template>
	<div class="resize">
		<Table
			v-model:column-widths="widths"
			:rows="books"
			:columns="columns"
			resizable
			aria-label="Reading list"
		/>
		<p data-testid="widths">
			Widths:
			{{
				columns.map((column) => `${column.header} ${widths[column.id] ?? column.width}`).join(', ')
			}}
		</p>
	</div>
</template>

<style scoped>
/* The table is as wide as its columns, and each column as wide as its width. */
.resize {
	overflow-x: auto;
}
.resize :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.resize :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.resize :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
/* The handle sits on the end edge of each header cell. */
.resize :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.resize :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
```

Drag the line at the end of the Title header to the right: the column grows under the pointer, and the line under the table gives the new width. Press Tab until the handle has focus and press the right arrow: the column grows by 10 pixels.

## What it does

- **Dragging.** Each header cell has a handle at its end edge. A drag changes the width of that column under the pointer, and the other columns keep theirs.
- **Keyboard.** The handle is a focusable separator: the left and right arrows change the width by 10 pixels, by 50 with Shift. Page Up and Page Down change it by 50, and Home and End go to the smallest and the largest width. Alt with an arrow does the same from the header cell.
- **Limits.** A width stays between the smallest and the largest width of the column.
- **Steps and an end.** Each step of a drag is a change, and the end of a drag is one commit, which is the moment to save.
- **Announcements.** A screen reader hears the new width, such as "Title, 240 pixels wide."
- **Attributes.** The table gives its width and each column its width as CSS variables, so a style lays the columns out.

## Use it

### Turn it on

Give the table `resizable`, and the table renders a handle in each header cell. `resizable` on a column says otherwise for that column: `resizable: false` keeps its width and has no handle.

```ts
resizable: true
```

### Lay the columns out

The table tells the widths; your style uses them. `--table-column-width` is on each column (`col`) and cell, and `--table-width` on the table: the sum of the widths, once every column has one. A table whose columns can be resized is as wide as its columns (`inline-size: var(--table-width)`). Do not stretch it to its frame: a drag starts from the width that the column has on the screen, and a column that is shown wider than its width does not follow the pointer.

```css
[data-slot='table'] {
	inline-size: var(--table-width);
	table-layout: fixed;
}
[data-slot='table-col'] {
	width: var(--table-column-width);
}
```

The handle is the part `[data-slot='table-resizer']`, with `data-dragging` during a drag. It needs `position: absolute` in a cell with `position: relative`, and `touch-action: none`.

### Keep the widths, if you need them

The widths are the state `columnWidths`: `{ [columnId]: pixels }`. A column without an entry has the `width` of its definition. Leave it to the table, or hold it with `columnWidths` and `onColumnWidthsChange`, as every state of the table works ([State and events](./state-and-events.md)). When a resize starts, the table gives every column that has no width yet the width it has on the screen, so the others hold their place.

## Set the limits

`width`, `minWidth` and `maxWidth` of a column are pixels. A resize by a person wins over `width`. `columnMinWidth` is the smallest width of a column without `minWidth`, 48 by default, and `columnMaxWidth` the largest width of a column without `maxWidth`, with no limit by default.

```ts
{ id: 'payee', width: 180, minWidth: 120, maxWidth: 260 }
```

```vue title="limits.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Payment = { id: string; payee: string; date: string; amount: number; status: string }

const columns: ColumnDef<Payment>[] = [
	// Never narrower than 120 and never wider than 260 pixels.
	{ id: 'payee', header: 'Payee', width: 180, minWidth: 120, maxWidth: 260 },
	{ id: 'date', header: 'Date', width: 120, format: 'date' },
	{ id: 'amount', header: 'Amount', width: 110, minWidth: 90, format: 'decimal' },
	// This column keeps its width: it has no handle.
	{ id: 'status', header: 'Status', width: 90, resizable: false },
]

const payments: Payment[] = [
	{ id: 'p1', payee: 'Northwind Energy', date: '2026-11-03', amount: 182.4, status: 'Paid' },
	{ id: 'p2', payee: 'City Water', date: '2026-11-08', amount: 41.75, status: 'Paid' },
	{ id: 'p3', payee: 'Fibre Net', date: '2026-11-15', amount: 39.99, status: 'Due' },
	{ id: 'p4', payee: 'Harbour Insurance', date: '2026-11-21', amount: 96, status: 'Due' },
]
</script>

<template>
	<div class="frame">
		<!-- A column without minWidth stops at columnMinWidth. -->
		<Table
			:rows="payments"
			:columns="columns"
			:column-min-width="70"
			resizable
			locale="en-GB"
			aria-label="Payments"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
```

Drag the end of Payee far to the right: it stops at 260 pixels. Drag it far to the left: it stops at 120. Status has no handle, because its column says resizable: false.

## Respond to a change

`onColumnWidthsChange(value, details)` runs for each step of a resize, with the reason `drag` for a pointer, `resize-key` for a key, `imperative` for code, and `escape-key` when Escape ends a drag and puts the widths back. `onColumnWidthsCommit(value, details)` runs once when a resize ends: on release of the handle, and after each key. `details.cancel()` in a change refuses it.

```vue title="steps.vue"
<script setup lang="ts">
import {
	Table,
	type ColumnDef,
	type ColumnWidths,
	type TableChangeDetails,
	type TableCommitDetails,
} from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Item = { id: string; item: string; shelf: string; count: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'item', header: 'Item', width: 160 },
	{ id: 'shelf', header: 'Shelf', width: 100 },
	{ id: 'count', header: 'Count', width: 90, format: 'integer' },
]

const items: Item[] = [
	{ id: 'i1', item: 'Copper wire', shelf: 'A3', count: 40 },
	{ id: 'i2', item: 'Wood screws', shelf: 'B1', count: 1200 },
	{ id: 'i3', item: 'Hinges', shelf: 'B4', count: 85 },
]

const steps = ref(0)
const log = ref<string[]>([])
const say = (line: string) => (log.value = [line, ...log.value].slice(0, 4))

// A drag reports each step: count them, and log every other change.
function changed(_value: ColumnWidths, details: TableChangeDetails) {
	if (details.reason === 'drag') steps.value++
	else say(`change: ${details.reason}`)
}
// One commit at the end of a drag, and one after each key.
function committed(value: ColumnWidths, details: TableCommitDetails) {
	say(`commit: Item ${value.item}, ${details.reason}`)
}
</script>

<template>
	<div class="frame">
		<Table
			:rows="items"
			:columns="columns"
			resizable
			aria-label="Stock room"
			@column-widths-change="changed"
			@column-widths-commit="committed"
		/>
	</div>
	<p data-testid="steps">Steps of a drag so far: {{ steps }}</p>
	<ol aria-label="Changes of the widths" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 6.4em;
}
</style>
```

Drag the end of Item: the count of steps grows as you move, and letting go writes one commit with the reason drag. Tab to a handle and press the right arrow: one change and one commit, both with the reason resize-key.

## Resize from code

`setColumnWidth(columnId, width)` gives a column a width in pixels, inside its limits, and `null` takes the width away again. `resetColumnWidths()` takes every width that a resize or `setColumnWidth` gave away, so each column has the width of its definition again. Both report a change and a commit with the reason `imperative`.

```ts
controller.setColumnWidth('to', 260)
controller.resetColumnWidths()
```

```vue title="from-code.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Flight = { id: string; flight: string; to: string; gate: string; time: string }

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight', width: 90 },
	{ id: 'to', header: 'To', width: 140 },
	{ id: 'gate', header: 'Gate', width: 70 },
	{ id: 'time', header: 'Time', width: 80 },
]

const flights: Flight[] = [
	{ id: 'f1', flight: 'LX 318', to: 'London City', gate: 'A4', time: '09:15' },
	{ id: 'f2', flight: 'OS 562', to: 'Vienna', gate: 'B12', time: '09:40' },
	{ id: 'f3', flight: 'SK 610', to: 'Copenhagen', gate: 'A9', time: '10:05' },
]

const controller = createTableController()
</script>

<template>
	<div>
		<Button @click="controller.setColumnWidth('to', 260)">Wide destination</Button>
		<Button @click="controller.setColumnWidth('to', null)">Destination as defined</Button>
		<Button @click="controller.resetColumnWidths()">Reset the widths</Button>
	</div>
	<div class="frame">
		<Table
			:rows="flights"
			:columns="columns"
			:controller="controller"
			resizable
			aria-label="Departures"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
```

Press Wide destination: To grows to 260 pixels. Drag another column wider, then press Reset the widths: every column has the width of its definition again.

## What's read out

The handle has the name "Resize" with the column (`resizeColumn` of [messages](./reference-messages.md)), and its value in words, such as "Title, 200 pixels wide." After a key changed the width, a screen reader hears the new value; `columnResized` writes your own sentence.

## Examples

### Widths that stay

A list of tickets that remembers the widths of the last visit. It saves in `onColumnWidthsCommit`, once a drag ends, rather than on every step.

```vue title="saved.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Table, type ColumnDef, type ColumnWidths } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Ticket = { id: string; key: string; title: string; owner: string; points: number }

const columns: ColumnDef<Ticket>[] = [
	{ id: 'key', header: 'Key', width: 80 },
	{ id: 'title', header: 'Title', width: 180 },
	{ id: 'owner', header: 'Owner', width: 100 },
	{ id: 'points', header: 'Points', width: 80, format: 'integer' },
]

const tickets: Ticket[] = [
	{ id: 't1', key: 'WEB-212', title: 'Dark mode for the settings page', owner: 'Priya', points: 5 },
	{ id: 't2', key: 'WEB-218', title: 'Export invoices as CSV', owner: 'Jonas', points: 3 },
	{ id: 't3', key: 'API-77', title: 'Rate limit the search endpoint', owner: 'Amara', points: 8 },
	{ id: 't4', key: 'WEB-225', title: 'Fix the date picker on Safari', owner: 'Liam', points: 2 },
]

const KEY = 'docs-column-resize-saved'
// The widths of the last visit, else none: each column has its own width.
const widths = shallowRef<ColumnWidths>(JSON.parse(localStorage.getItem(KEY) ?? '{}'))
// Saves once, when a drag ends, not on every step.
const save = (value: ColumnWidths) => localStorage.setItem(KEY, JSON.stringify(value))
function forget() {
	localStorage.removeItem(KEY)
	widths.value = {}
}
</script>

<template>
	<div>
		<Button @click="forget">Forget my widths</Button>
	</div>
	<div class="frame">
		<Table
			v-model:column-widths="widths"
			:rows="tickets"
			:columns="columns"
			resizable
			aria-label="Sprint tickets"
			@column-widths-commit="save"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
```

Make Title wider and reload the page: the width stays. Press Forget my widths: every column has its own width again.

### Width presets

A log viewer with two layouts, one for reading messages and one for comparing services. A preset is a whole `columnWidths` value, so it is one change.

```vue title="presets.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Table, type ColumnDef, type ColumnWidths } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Entry = { id: string; time: string; level: string; service: string; message: string }

const columns: ColumnDef<Entry>[] = [
	{ id: 'time', header: 'Time', width: 90 },
	{ id: 'level', header: 'Level', width: 70 },
	{ id: 'service', header: 'Service', width: 110 },
	{ id: 'message', header: 'Message', width: 260 },
]

const entries: Entry[] = [
	{
		id: 'e1',
		time: '14:02:11',
		level: 'info',
		service: 'checkout',
		message: 'Order 5512 paid by card',
	},
	{
		id: 'e2',
		time: '14:02:13',
		level: 'warn',
		service: 'mailer',
		message: 'Retrying the receipt for order 5512',
	},
	{
		id: 'e3',
		time: '14:02:20',
		level: 'error',
		service: 'search',
		message: 'Index shard 3 did not answer in 2 s',
	},
	{ id: 'e4', time: '14:02:31', level: 'info', service: 'checkout', message: 'Order 5513 placed' },
	{ id: 'e5', time: '14:02:40', level: 'info', service: 'auth', message: 'User 88 signed in' },
]

// A preset is a whole set of widths, in one change.
const presets: Record<string, ColumnWidths> = {
	Messages: { time: 70, level: 50, service: 80, message: 420 },
	Services: { time: 90, level: 70, service: 200, message: 260 },
}
const widths = shallowRef<ColumnWidths>({})
</script>

<template>
	<div>
		<Button v-for="(preset, name) in presets" :key="name" @click="widths = preset">
			{{ name }} first
		</Button>
		<Button @click="widths = {}">As defined</Button>
	</div>
	<div class="frame">
		<Table
			v-model:column-widths="widths"
			:rows="entries"
			:columns="columns"
			resizable
			aria-label="Service log"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow-x: auto;
}
.frame :deep([data-slot='table']) {
	inline-size: var(--table-width);
	table-layout: fixed;
}
.frame :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
.frame :deep([data-slot='table-cell']) {
	position: relative;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.frame :deep([data-slot='table-resizer']) {
	position: absolute;
	inset-block: 0;
	inset-inline-end: 0;
	inline-size: 7px;
	background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
	cursor: col-resize;
	touch-action: none;
}
.frame :deep([data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging])) {
	background-image: linear-gradient(Highlight, Highlight);
	background-size: 3px 100%;
	outline: none;
}
</style>
```

Press Messages first: Message takes most of the room. Press Services first: Service grows and Message shrinks. Press As defined to go back.

## Keyboard

| Key | What it does |
| --- | --- |
| Left or Right, on a handle | Makes the column narrower or wider by 10 pixels |
| Shift with Left or Right, on a handle | By 50 pixels |
| Page Up or Page Down, on a handle | Makes the column wider or narrower by 50 pixels |
| Home, on a handle | Gives the column its smallest width |
| End, on a handle | Gives the column its largest width. Without a `maxWidth` or `columnMaxWidth`, it does nothing |
| Alt with Left or Right, on a header cell | Makes the column narrower or wider by 10 pixels, with Shift by 50 |
| Escape, during a drag | Ends the drag and puts the widths back |

Left and Right follow the reading direction.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `resizable` | Lets a person resize every column. Defaults to false |
| `columnMinWidth` | The smallest width of a column without `minWidth`. Defaults to 48 |
| `columnMaxWidth` | The largest width of a column without `maxWidth`. Without it, no limit |
| `columnWidths`, `defaultColumnWidths` | `{ [columnId]: pixels }` |
| `onColumnWidthsChange(value, details)` | Runs for each step of a resize |
| `onColumnWidthsCommit(value, details)` | Runs once when a resize ends: on release, and after each key |

On a column: `resizable`, `width`, `minWidth` and `maxWidth`.

### Methods

| Method | What it does |
| --- | --- |
| `setColumnWidth(columnId, width)` | Gives a column a width in pixels, or takes it away with `null` |
| `resetColumnWidths()` | Takes every width away |

### Attributes

- `--table-width` on the table and `--table-column-width` on a column and a cell, for a table with widths. The table has `data-sized` while every column has a width.
- The part `[data-slot='table-resizer']`, a `separator` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`, and `data-dragging` during a drag.

### Names

- **Types:** `ColumnWidths`.
- **Messages:** `resizeColumn`, `columnResized`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=columns).
