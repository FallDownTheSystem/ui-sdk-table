# Row window

Render only the rows near the scroll frame, so a table of many thousand rows stays fast.

A row window is for lists far longer than a screen: a server log, a year of sensor readings, every contact of a company. The table keeps all rows in its list and puts only a few dozen in the page, with a spacer row for the rest. Turn it on with `rowWindow`.

```vue title="window.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Reading = { id: string; number: number; sensor: string; value: number }

const SENSORS = ['North', 'East', 'South', 'West']
const readings: Reading[] = Array.from({ length: 10_000 }, (_, index) => ({
	id: `r${index + 1}`,
	number: index + 1,
	sensor: SENSORS[index % SENSORS.length] ?? '',
	value: (index * 7919) % 1000,
}))

const columns: ColumnDef<Reading>[] = [
	{ id: 'number', header: 'Row', format: 'integer' },
	{ id: 'sensor', header: 'Sensor' },
	{ id: 'value', header: 'Value', format: 'integer' },
]

const controller = createTableController()
</script>

<template>
	<div>
		<Button @click="controller.scrollToRow('r5000', 'center')">Row 5,000</Button>
		<Button @click="controller.scrollToRow('r1', 'start')">First row</Button>
	</div>
	<!-- The frame scrolls. The table renders the rows near it, and a spacer for the rest. -->
	<div class="frame">
		<Table
			:rows="readings"
			:columns="columns"
			:controller="controller"
			:row-height="35"
			row-window
			sticky-header
			aria-label="Ten thousand readings"
		/>
	</div>
</template>

<style scoped>
.frame {
	block-size: 280px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}

.frame :deep(tr[data-sticky] > *) {
	background: light-dark(#fff, #1a1a19);
}

.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
```

Scroll the frame, or press Row 5,000. The table renders a few dozen rows at a time, and a jump takes one step.

## What it does

- **Rows near the frame.** The table renders the rows that the scroll frame shows, and `overscan` rows more on each side.
- **Spacers.** A spacer row stands in for the rows that are not rendered, so the scrollbar is as long as the whole list.
- **Rows of any height.** With `rowHeight` every row has one height. Without it, the window measures each row as it renders.
- **Jumps.** `scrollToRow` scrolls any row into view in one step, also a row that is not rendered yet.
- **Focus.** A key that moves the active cell to a row that is not rendered scrolls it into view, and the row with the active cell stays rendered, so the table keeps its tab stop.
- **Screen readers.** `aria-rowcount` and `aria-rowindex` count every row, so a screen reader says the place of a row among all of them.

## Use it

### Turn it on

Give the table `rowWindow`, and put it in a frame with a height limit and `overflow: auto`. The frame is the nearest parent whose content is higher than itself, or the page.

```ts
rowWindow: true,
rowHeight: 35,
```

Each row needs a stable id: its `id` property, or what `getRowId(row, index, parent)` returns. The table never copies or changes a row object, so 10,000 rows stay 10,000 objects of yours.

### Give the rows a height

`rowHeight` gives every row one height in pixels. The table writes it as the CSS variable `--table-row-height`, so the style gives each row that height:

```css
[data-slot='table-row'] {
	block-size: var(--table-row-height);
}
```

Without `rowHeight`, the window measures each row, and `estimatedRowHeight` (36 by default) is the height of a row that it did not measure yet. With `hasDetail` it measures too, and `rowHeight` is only what a row counts with before.

### Style the spacers

The table has `data-row-window`. A spacer row is `[data-slot='table-spacer']` and needs `block-size: var(--table-spacer-size)`. The reference table and the site already do this.

## Jump to a row

`controller.scrollToRow(rowId, align)` scrolls a row into view in one step, also when the row is not rendered yet. `align` is `start`, `center`, `end` or `nearest` (the default). A pinned row is in view at all times, so a jump to it does nothing. A row that a filter, a page or a closed parent row hides throws an error that says so.

```ts
controller.scrollToRow('p1500', 'center')
```

```vue title="jump.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Parcel = { id: string; number: number; city: string; weight: number }

const CITIES = ['Lyon', 'Porto', 'Gent', 'Turin', 'Malmö']
const parcels: Parcel[] = Array.from({ length: 3_000 }, (_, index) => ({
	id: `p${index + 1}`,
	number: index + 1,
	city: CITIES[index % CITIES.length] ?? '',
	weight: ((index * 37) % 200) / 10,
}))

const columns: ColumnDef<Parcel>[] = [
	{ id: 'number', header: 'Parcel', format: 'integer' },
	{ id: 'city', header: 'City' },
	{ id: 'weight', header: 'Weight', format: 'decimal', formatOptions: { suffix: ' kg' } },
]

const controller = createTableController()
const target = shallowRef(1500)
const aligns = ['start', 'center', 'end', 'nearest'] as const
</script>

<template>
	<div role="toolbar" aria-label="Jump to a parcel" class="buttons">
		<label>
			Parcel
			<input v-model.number="target" type="number" min="1" max="3000" />
		</label>
		<button
			v-for="align in aligns"
			:key="align"
			type="button"
			@click="controller.scrollToRow(`p${target}`, align)"
		>
			{{ align }}
		</button>
	</div>
	<div class="frame">
		<Table
			:rows="parcels"
			:columns="columns"
			:controller="controller"
			:row-height="35"
			row-window
			sticky-header
			aria-label="Parcels of the day"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8px;
}
.buttons input {
	inline-size: 6em;
}
.frame {
	block-size: 250px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	inset-block-start: 0;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
```

Type 1500 and press center: parcel 1,500 stands in the middle of the frame. Press start and end to see the same row at the top and at the bottom.

## Rows of different heights

When text wraps, rows have different heights. Leave out `rowHeight`: the window measures each row once it renders, and the rows after it move to fit. Set `estimatedRowHeight` near the height of a usual row, so the scrollbar is about right before a row was measured.

```ts
rowWindow: true,
estimatedRowHeight: 56,
```

```vue title="heights.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Message = { id: string; author: string; text: string }

const AUTHORS = ['Ines', 'Tomas', 'Mira', 'Jonah']
const TEXTS = [
	'Deployed.',
	'The build of the docs failed on a missing link. I fixed the link and started it again.',
	'Lunch?',
	'The numbers of last week are in the shared sheet. Sales went up in the north, the south stayed where it was, and the west lost two large customers to a cheaper offer.',
	'Thanks!',
]
const messages: Message[] = Array.from({ length: 2_000 }, (_, index) => ({
	id: `m${index + 1}`,
	author: AUTHORS[index % AUTHORS.length] ?? '',
	text: `${index + 1}. ${TEXTS[(index * 3) % TEXTS.length] ?? ''}`,
}))

const columns: ColumnDef<Message>[] = [
	{ id: 'author', header: 'From' },
	{ id: 'text', header: 'Message' },
]

const controller = createTableController()
</script>

<template>
	<div role="toolbar" aria-label="Jump" class="buttons">
		<button type="button" @click="controller.scrollToRow('m1000', 'start')">Message 1,000</button>
		<button type="button" @click="controller.scrollToRow('m2000', 'end')">Last message</button>
	</div>
	<!-- No rowHeight: the window measures each row, and counts with 56 pixels for a row it did not measure yet. -->
	<div class="frame">
		<Table
			:rows="messages"
			:columns="columns"
			:controller="controller"
			:estimated-row-height="56"
			row-window
			aria-label="Messages of the team"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.frame {
	block-size: 280px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep([data-slot='table-cell']) {
	vertical-align: top;
}
.frame :deep(td:last-child) {
	white-space: normal;
	max-inline-size: 420px;
}
</style>
```

Scroll the messages: short ones take one line and long ones three. Press Message 1,000: the jump lands on message 1,000 at the top, though most rows were never measured.

## Overscan and focus

`overscan` is how many rows more than the frame shows the window renders on each side, 8 by default. More rows make a fast scroll show fewer empty moments; fewer rows make each render cheaper.

The window works with the [grid focus](./grid-focus.md): an arrow key, Page Down or Control with End can move the active cell to a row that is not rendered, and the window scrolls to it. A press on a row that an edge of the frame cuts does not move the rows.

```vue title="overscan.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

type Trade = { id: string; number: number; symbol: string; price: number }

const SYMBOLS = ['ACME', 'BOLT', 'CORA', 'DUNE', 'ELMO']
const trades: Trade[] = Array.from({ length: 5_000 }, (_, index) => ({
	id: `t${index + 1}`,
	number: index + 1,
	symbol: SYMBOLS[index % SYMBOLS.length] ?? '',
	price: 100 + ((index * 131) % 900) / 10,
}))

const columns: ColumnDef<Trade>[] = [
	{ id: 'number', header: 'Trade', format: 'integer' },
	{ id: 'symbol', header: 'Symbol' },
	{ id: 'price', header: 'Price', format: 'decimal' },
]

const overscan = shallowRef(8)
// Count the rows in the page, to see what the window renders.
const frame = useTemplateRef<HTMLElement>('frame')
const rendered = shallowRef(0)
const count = () => {
	rendered.value = frame.value?.querySelectorAll('[data-slot="table-row"]').length ?? 0
}
let observer: MutationObserver | undefined
onMounted(() => {
	count()
	observer = new MutationObserver(count)
	if (frame.value) observer.observe(frame.value, { childList: true, subtree: true })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
	<p class="bar">
		<label>
			Overscan
			<select v-model.number="overscan">
				<option :value="0">0</option>
				<option :value="8">8 (the default)</option>
				<option :value="40">40</option>
			</select>
		</label>
		<span>Rows in the page: {{ rendered }}</span>
	</p>
	<div ref="frame" class="frame">
		<Table
			:rows="trades"
			:columns="columns"
			:row-height="35"
			:overscan="overscan"
			row-window
			sticky-header
			aria-label="Trades of the day"
		/>
	</div>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 20px;
	align-items: center;
}
.frame {
	block-size: 250px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	inset-block-start: 0;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
```

Choose 0, then 40 under Overscan: the count of rows in the page goes from about 8 to about 88. Press a cell and press Control with End: focus lands on trade 5,000.

## A window over the columns

A table with a hundred columns or more has the same problem sideways: a week of each store, a day of each sensor. `columnWindow` renders only the columns near the scroll frame, and two more on each side. It works alone or with `rowWindow`.

```ts
columnWindow: true,
```

- **Columns near the frame.** The frame is the nearest parent that scrolls sideways, or the page. Each row has a spacer cell where columns are left out, and the `colgroup` has a spacer column, so the columns after it stay in their places.
- **Every column has a width.** The window must know where a column is without the column in the page, so a column without `width` is 150 pixels wide. The table then has `data-sized` and `--table-width`: give it `table-layout: fixed` and `inline-size: var(--table-width)`.
- **Always rendered.** Pinned columns, columns that lead the table (a checkbox, the row numbers) and the column of the active cell stay in the page wherever the frame is, so the table keeps its tab stop.
- **Keys.** An arrow key, Home, End or Control with End that moves the active cell to a column that is not rendered scrolls it into view, and so does Shift with an arrow that grows a range. A copy, a paste and a fill read the values of every cell of a range, in the page or not.
- **Cells that span.** A header group, a group row, a detail row and the empty row cover the columns in the page and the spacers between them. Their `colspan` counts the columns of the markup, and `aria-colspan` the columns of the grid. Where a header group ends among the columns that are left out, the spacer splits, so each group stands over its own columns.
- **Screen readers.** `aria-colcount` and `aria-colindex` count every column, rendered or not.

Style the spacers so that they add no width of their own:

```css
[data-slot='table'][data-column-window] {
	table-layout: fixed;
	inline-size: var(--table-width);
}
:is([data-slot='table-col'], [data-slot='table-col-spacer']) {
	inline-size: var(--table-column-width);
}
[data-slot='table-cell-spacer'] {
	padding: 0;
}
```

```vue title="columns.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

type Store = { id: string; name: string; sales: number[] }

const WEEKS = 104
const stores: Store[] = ['Lisbon', 'Nairobi', 'Osaka', 'Quito', 'Tunis', 'Vienna'].map(
	(name, index) => ({
		id: name.toLowerCase(),
		name,
		sales: Array.from({ length: WEEKS }, (_, week) => 400 + ((week * 37 + index * 91) % 300)),
	}),
)

const columns: ColumnDef<Store>[] = [
	{ id: 'name', header: 'Store', width: 110 },
	...Array.from({ length: WEEKS }, (_, week): ColumnDef<Store> => ({
		id: `w${week + 1}`,
		header: `Week ${week + 1}`,
		width: 90,
		value: (store) => store.sales[week],
		format: 'integer',
	})),
]

// Count the header cells in the page, to see what the window renders.
const frame = useTemplateRef<HTMLElement>('frame')
const rendered = shallowRef(0)
const count = () => {
	rendered.value = frame.value?.querySelectorAll('thead th').length ?? 0
}
let observer: MutationObserver | undefined
onMounted(() => {
	count()
	observer = new MutationObserver(count)
	if (frame.value) observer.observe(frame.value, { childList: true, subtree: true })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
	<p class="bar">
		<span>Columns in the page: {{ rendered }} of {{ columns.length }}</span>
	</p>
	<div ref="frame" class="frame">
		<Table
			:rows="stores"
			:columns="columns"
			:default-column-pinning="{ start: ['name'] }"
			column-window
			aria-label="Sales of each week"
		/>
	</div>
</template>

<style scoped>
.frame {
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
/* Every column has a width, and the table is as wide as their sum. */
.frame :deep([data-slot='table']) {
	table-layout: fixed;
	inline-size: var(--table-width);
}
.frame :deep(:is([data-slot='table-col'], [data-slot='table-col-spacer'])) {
	inline-size: var(--table-column-width);
}
.frame :deep([data-slot='table-cell-spacer']) {
	padding: 0;
}
.frame :deep([data-pinned]) {
	position: sticky;
	inset-inline-start: var(--table-pin-offset);
	background: light-dark(#fff, #1a1a19);
}
</style>
```

Scroll the frame sideways: the count of columns in the page stays near twelve of the 105. Press a cell and press End: focus lands on week 104.

## Examples

### Server log

Twenty thousand lines of a log with a search. The search filters the full list; the window renders only the lines that pass, and the count of lines comes from the view.

```vue title="log.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Line = { id: string; time: string; level: string; text: string }

const LEVELS = ['info', 'info', 'info', 'warn', 'info', 'error']
const TEXTS = [
	'GET /orders 200',
	'cache miss for /prices',
	'slow query 1.8 s',
	'payment refused by bank',
]
const lines: Line[] = Array.from({ length: 20_000 }, (_, index) => {
	const seconds = index * 3
	const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
	return {
		id: `l${index + 1}`,
		time: clock.map((part) => String(part).padStart(2, '0')).join(':'),
		level: LEVELS[index % LEVELS.length] ?? 'info',
		text: TEXTS[index % TEXTS.length] ?? '',
	}
})

const columns: ColumnDef<Line>[] = [
	{ id: 'time', header: 'Time' },
	{ id: 'level', header: 'Level' },
	{ id: 'text', header: 'Message' },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Log" class="buttons">
		<input
			type="search"
			aria-label="Search the log"
			placeholder="Search the log"
			:value="view?.search ?? ''"
			@input="controller.setSearch(($event.target as HTMLInputElement).value)"
		/>
		<button type="button" @click="controller.scrollToRow('l1', 'start')">Oldest</button>
		<button type="button" @click="controller.scrollToRow('l20000', 'end')">Newest</button>
		<span>{{ view?.dataRowCount.toLocaleString('en-US') }} lines</span>
	</div>
	<div class="frame">
		<Table
			:rows="lines"
			:columns="columns"
			:controller="controller"
			:row-height="30"
			row-window
			sticky-header
			aria-label="Server log"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	align-items: center;
	gap: 8px;
}
.frame {
	block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
	font-family: ui-monospace, monospace;
	font-size: 13px;
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	inset-block-start: 0;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
```

Type slow in the search: the count drops to 5,000 lines and the frame shows only slow queries. Clear it and press Newest to jump to the last line.

### Contacts with letters

A long contact list with a letter bar, like the one on a phone. A letter jumps to the first contact whose name starts with it.

```vue title="contacts.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Contact = { id: string; name: string; city: string }

const FIRST = [
	'Ada',
	'Bo',
	'Cleo',
	'Dan',
	'Eva',
	'Finn',
	'Gil',
	'Hana',
	'Ivo',
	'Jade',
	'Kai',
	'Lena',
]
const LAST = [
	'Moreau',
	'Novak',
	'Olsen',
	'Pires',
	'Quinn',
	'Rossi',
	'Silva',
	'Tanaka',
	'Weber',
	'Young',
]
const CITIES = ['Bern', 'Oslo', 'Riga', 'Kyoto', 'Lima']
// The contacts come in the order of the letters, so the first one of a letter is found by its name.
const contacts: Contact[] = FIRST.flatMap((first) =>
	Array.from({ length: 300 }, (_, index) => ({
		first,
		name: `${first} ${LAST[index % LAST.length]} ${index + 1}`,
		city: CITIES[index % CITIES.length] ?? '',
	})),
).map(({ name, city }, index) => ({ id: `c${index + 1}`, name, city }))

const letters = FIRST.map((first) => first[0] ?? '')
const firstOf = (letter: string) => contacts.find((contact) => contact.name.startsWith(letter))?.id

const columns: ColumnDef<Contact>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'city', header: 'City' },
]

const controller = createTableController()
const jump = (letter: string) => {
	const id = firstOf(letter)
	if (id) controller.scrollToRow(id, 'start')
}
</script>

<template>
	<div class="book">
		<nav aria-label="Letters" class="letters">
			<button v-for="letter in letters" :key="letter" type="button" @click="jump(letter)">
				{{ letter }}
			</button>
		</nav>
		<div class="frame">
			<Table
				:rows="contacts"
				:columns="columns"
				:controller="controller"
				:row-height="32"
				row-window
				aria-label="Contacts"
			/>
		</div>
	</div>
</template>

<style scoped>
.book {
	display: flex;
	gap: 8px;
}
.letters {
	display: flex;
	flex-direction: column;
	gap: 2px;
}
.letters button {
	min-inline-size: 2em;
	padding: 0;
}
.frame {
	flex: 1;
	block-size: 300px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep([data-slot='table-row']) {
	block-size: var(--table-row-height);
}
</style>
```

Press K: the frame jumps to the first contact whose name starts with K, at the top. Press A to go back to the start.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `rowWindow` | Renders only the rows near the scroll frame, with a spacer row for the rest. Defaults to false |
| `rowHeight` | One height for every row, in pixels. Without it, the window measures each row |
| `estimatedRowHeight` | The height of a row that the window did not measure yet, in pixels. Defaults to 36 |
| `overscan` | How many rows more than the frame shows it renders on each side. Defaults to 8 |
| `columnWindow` | Renders only the columns near the scroll frame, with a spacer cell in each row for the rest. A column without a width is 150 pixels wide. Defaults to false |
| `getRowId(row, index, parent)` | A stable id for a row. Without it, the `id` property of the row is used |

### Methods

| Method | What it does |
| --- | --- |
| `scrollToRow(rowId, align?)` | Scrolls a row into view in one step, also when it is not rendered. `align` is `start`, `center`, `end` or `nearest` (the default) |

### Attributes

- `data-row-window` on the table, and the CSS variable `--table-row-height` when it has `rowHeight`.
- A spacer row is `[data-slot='table-spacer']`, with the CSS variable `--table-spacer-size`.
- `aria-rowcount` on the table and `aria-rowindex` on each row count every row, rendered or not.
- `data-column-window` on the table. A spacer column is `[data-slot='table-col-spacer']` with `--table-column-width`, and a spacer cell is `[data-slot='table-cell-spacer']` with `--table-spacer-size`, its width in pixels, and `aria-hidden`.
- `aria-colcount` on the table and `aria-colindex` on each cell count every column. A cell that spans columns that are left out has `aria-colspan` with the columns of the grid that it covers.

### Names

- **Types:** `RowAlign`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
