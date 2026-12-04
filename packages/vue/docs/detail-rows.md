# Detail rows

Open one wide row of detail under a row.

A detail row is for what does not fit in a cell: the note of a late order, the lines of an invoice, the summary of a change to review. Turn it on with `hasDetail(row)`, which names the rows that have one.

```vue title="detail.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Order = { id: string; customer: string; state: string; note: string }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', state: 'Paid', note: '' },
	{ id: 'o2', customer: 'Sola', state: 'Late', note: 'Ten days late. Send a reminder today.' },
	{ id: 'o3', customer: 'Arc', state: 'Open', note: 'Waits for the signed contract.' },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer' },
	{ id: 'state', header: 'State' },
]

// A paid order has nothing more to say. Pass the same function at each render.
const hasDetail = (order: Order) => order.state !== 'Paid'
const open = shallowRef<readonly string[]>([])
</script>

<template>
	<Table
		v-model:expanded="open"
		:rows="orders"
		:columns="columns"
		:has-detail="hasDetail"
		aria-label="Orders with notes"
	>
		<template #col-customer="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Note of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">{{ row.note }}</template>
	</Table>
</template>
```

Press the arrow before Sola to open its note. Northway is paid and has no note, so it has no arrow.

## What it does

- **One wide row.** A detail row is one row under its row, as wide as the table, which opens and closes as a [tree row](./tree-rows.md) does.
- **Only some rows.** `hasDetail(row)` decides which rows have one. A row without a detail row has nothing to open.
- **Same state as a tree.** The open rows are in `expanded`, with the open tree rows and groups.
- **Your content.** The reference table's `detail` content fills the detail row.
- **No values.** A detail row holds no cells of data: a cell range, a copy and a paste pass over it.

## Use it

### Name the rows

Give the table `hasDetail`. Pass the same function while its answers are the same: a new function makes the table list its rows again.

```ts
const hasDetail = (order: Order) => order.state !== 'Paid'
```

### Keep the open rows, if you need them

The open rows are the state `expanded`. Start with `defaultExpanded`, or hold it yourself with `expanded` and `onExpandedChange` ([State and events](./state-and-events.md)).

### Fill it

The reference table's `detail` content fills the detail row. It receives `row`, `node` and `toggleExpanded`. Custom [cell content](./cells-and-slots.md) receives `expandable`, `expanded` and `toggleExpanded`, for the button that opens it.

## Rows without detail

`hasDetail` answers for each row. A row that it refuses has `expandable` false, so the button does not render. To change which rows have a detail row, pass another function; keep each function you make, so the table lists its rows again only when the choice changes.

```vue title="which-rows.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Flight = { id: string; flight: string; to: string; delay: number; reason: string }

const flights: Flight[] = [
	{ id: 'f1', flight: 'LX 318', to: 'London', delay: 0, reason: '' },
	{
		id: 'f2',
		flight: 'AF 1015',
		to: 'Paris',
		delay: 45,
		reason: 'The crew arrives late from Nice.',
	},
	{ id: 'f3', flight: 'KL 1962', to: 'Amsterdam', delay: 10, reason: 'Waiting for a gate.' },
	{ id: 'f4', flight: 'IB 3471', to: 'Madrid', delay: 0, reason: '' },
	{ id: 'f5', flight: 'SK 610', to: 'Oslo', delay: 90, reason: 'A part of an engine is replaced.' },
]

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight' },
	{ id: 'to', header: 'To' },
	{ id: 'delay', header: 'Delay', format: 'integer', formatOptions: { suffix: ' min' } },
]

// Two functions made once: the table lists its rows again only when the choice changes.
const anyDelay = (flight: Flight) => flight.delay > 0
const longDelay = (flight: Flight) => flight.delay >= 30
const hasDetail = shallowRef(anyDelay)
</script>

<template>
	<fieldset class="bar">
		<legend>Explain</legend>
		<label><input v-model="hasDetail" type="radio" :value="anyDelay" /> every delay</label>
		<label
			><input v-model="hasDetail" type="radio" :value="longDelay" /> delays of 30 min or more</label
		>
	</fieldset>
	<Table :rows="flights" :columns="columns" :has-detail="hasDetail" aria-label="Departures">
		<template #col-flight="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Reason for ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">{{ row.reason }}</template>
	</Table>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 16px;
	border: none;
	padding: 0;
	margin-block-end: 8px;
}
</style>
```

Every late flight has an arrow. Choose delays of 30 min or more: the arrow before KL 1962 goes away, and AF 1015 and SK 610 keep theirs.

## Detail content

The `detail` content gets the row object, its `node` (with its `id`) and `toggleExpanded`, so a button inside the detail can close it. The detail row has `data-kind="detail"` for its style.

```vue title="content.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Room = { id: string; name: string; floor: number; seats: number; gear: string[] }

const rooms: Room[] = [
	{ id: 'atlas', name: 'Atlas', floor: 1, seats: 4, gear: ['Screen', 'Whiteboard'] },
	{ id: 'borea', name: 'Borea', floor: 2, seats: 10, gear: ['Projector', 'Phone', 'Camera'] },
	{ id: 'calla', name: 'Calla', floor: 2, seats: 6, gear: ['Screen'] },
]

const columns: ColumnDef<Room>[] = [
	{ id: 'name', header: 'Room' },
	{ id: 'floor', header: 'Floor', format: 'integer' },
	{ id: 'seats', header: 'Seats', format: 'integer' },
]

const hasDetail = () => true
</script>

<template>
	<Table :rows="rooms" :columns="columns" :has-detail="hasDetail" aria-label="Meeting rooms">
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Gear of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<!-- The detail gets the row, its node, and toggleExpanded to close it from inside. -->
		<template #detail="{ row, node, toggleExpanded }">
			<div class="detail">
				<ul>
					<li v-for="item in row.gear" :key="item">{{ item }}</li>
				</ul>
				<span class="id">Room id {{ node.id }}</span>
				<button type="button" @click="toggleExpanded">Close</button>
			</div>
		</template>
	</Table>
</template>

<style scoped>
.detail {
	display: flex;
	align-items: center;
	gap: 16px;
}
.detail ul {
	display: flex;
	gap: 12px;
	margin: 0;
	padding: 0;
	list-style: none;
}
.id {
	opacity: 0.6;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#f4f4f5, #262625);
}
</style>
```

Press the arrow before Borea: its gear shows in a grey row with the id borea. Press Close inside the detail row to close it again.

## Detail rows in a row window

With `hasDetail`, the [row window](./row-window.md) measures each row, because a detail row has a height of its own; `rowHeight` is then what a row counts with before it is measured. `expand(rowId)` opens a detail row from code, `collapse(rowId)` closes it, and `collapseAll()` closes every detail row. `expandAll()` leaves detail rows as they are.

```vue title="window.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Visit = { id: string; number: number; page: string; note: string }

const PAGES = ['/pricing', '/docs', '/blog', '/signup']
const visits: Visit[] = Array.from({ length: 2_000 }, (_, index) => ({
	id: `v${index + 1}`,
	number: index + 1,
	page: PAGES[index % PAGES.length] ?? '',
	note: `Came from a search, stayed ${(index % 9) + 1} minutes and left from ${PAGES[(index + 1) % PAGES.length]}.`,
}))

const columns: ColumnDef<Visit>[] = [
	{ id: 'number', header: 'Visit', format: 'integer' },
	{ id: 'page', header: 'Page' },
]

const hasDetail = () => true
const controller = createTableController()
const openAndGo = () => {
	controller.expand('v1200')
	controller.scrollToRow('v1200', 'start')
}
</script>

<template>
	<button type="button" @click="openAndGo">Open visit 1,200</button>
	<!-- With detail rows, the window measures each row: rowHeight is only where it starts. -->
	<div class="frame">
		<Table
			:rows="visits"
			:columns="columns"
			:controller="controller"
			:has-detail="hasDetail"
			:row-height="34"
			row-window
			aria-label="Visits of the site"
		>
			<template #col-number="{ text, expandable, expanded, toggleExpanded }">
				<button
					v-if="expandable"
					type="button"
					:aria-expanded="expanded"
					:aria-label="`Path of visit ${text}`"
					@click="toggleExpanded"
				>
					{{ expanded ? '▾' : '▸' }}
				</button>
				{{ text }}
			</template>
			<template #detail="{ row }">{{ row.note }}</template>
		</Table>
	</div>
</template>

<style scoped>
.frame {
	block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
	margin-block-start: 8px;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#f4f4f5, #262625);
	padding-block: 12px;
}
</style>
```

Press Open visit 1,200: the frame jumps to visit 1,200 with its path open under it. Scroll on: the other rows keep their place.

## Examples

### Invoices with their lines

Each invoice of more than one line opens to show its lines; an invoice of one line has nothing more to show and no arrow.

```vue title="invoices.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Line = { item: string; amount: number }
type Invoice = { id: string; client: string; date: string; lines: Line[] }

const invoices: Invoice[] = [
	{
		id: 'INV-101',
		client: 'Bakery Vogel',
		date: '2026-11-02',
		lines: [
			{ item: 'Logo design', amount: 900 },
			{ item: 'Business cards', amount: 140 },
		],
	},
	{
		id: 'INV-102',
		client: 'Hotel Mar',
		date: '2026-11-09',
		lines: [{ item: 'Website', amount: 4200 }],
	},
	{
		id: 'INV-103',
		client: 'Studio Nine',
		date: '2026-11-21',
		lines: [
			{ item: 'Photos, one day', amount: 1200 },
			{ item: 'Editing', amount: 380 },
			{ item: 'Travel', amount: 95 },
		],
	},
]

const total = (invoice: Invoice) => invoice.lines.reduce((sum, line) => sum + line.amount, 0)
const euros = (value: number) =>
	value.toLocaleString('en-US', { style: 'currency', currency: 'EUR' })

const columns: ColumnDef<Invoice>[] = [
	{ id: 'id', header: 'Invoice' },
	{ id: 'client', header: 'Client' },
	{ id: 'date', header: 'Date' },
	{
		id: 'total',
		header: 'Total',
		value: total,
		format: 'currency',
		formatOptions: { currency: 'EUR', showUnit: true },
	},
]

// Only an invoice of more than one line has something to show.
const hasDetail = (invoice: Invoice) => invoice.lines.length > 1
</script>

<template>
	<Table
		:rows="invoices"
		:columns="columns"
		:has-detail="hasDetail"
		locale="en-US"
		aria-label="Invoices of November"
	>
		<template #col-id="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Lines of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">
			<ul class="lines">
				<li v-for="line in row.lines" :key="line.item">
					<span>{{ line.item }}</span>
					<span>{{ euros(line.amount) }}</span>
				</li>
			</ul>
		</template>
	</Table>
</template>

<style scoped>
.lines {
	max-inline-size: 320px;
	margin: 0 0 0 2em;
	padding: 0;
	list-style: none;
}
.lines li {
	display: flex;
	justify-content: space-between;
	font-variant-numeric: tabular-nums;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#fafafa, #262625);
}
</style>
```

Press the arrow before INV-103: three lines show with their amounts. INV-102 has one line and no arrow.

### Changes to review

A list of changes where the detail holds the summary and an Approve button. The button gives the owner a new row object, and closes the detail with `toggleExpanded`.

```vue title="review.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Request = { id: string; title: string; author: string; state: string; summary: string }

const requests = shallowRef<Request[]>([
	{
		id: 'pr-41',
		title: 'Faster search',
		author: 'Raf',
		state: 'Open',
		summary: 'The search waits for a pause in typing, so a long list does not filter on each key.',
	},
	{
		id: 'pr-42',
		title: 'Dark theme',
		author: 'Pia',
		state: 'Open',
		summary: 'Adds a dark theme that follows the setting of the system.',
	},
	{
		id: 'pr-43',
		title: 'Fix the date format',
		author: 'Sun',
		state: 'Open',
		summary: 'Dates of the export used the locale of the machine. They now follow the table.',
	},
])

const columns: ColumnDef<Request>[] = [
	{ id: 'title', header: 'Change' },
	{ id: 'author', header: 'Author' },
	{ id: 'state', header: 'State' },
]

const hasDetail = () => true
const expanded = shallowRef<readonly string[]>(['pr-41'])
// A new row object for the changed request: the table never changes a row itself.
const approve = (id: string, close: () => void) => {
	requests.value = requests.value.map((request) =>
		request.id === id ? { ...request, state: 'Approved' } : request,
	)
	close()
}
</script>

<template>
	<Table
		v-model:expanded="expanded"
		:rows="requests"
		:columns="columns"
		:has-detail="hasDetail"
		aria-label="Changes to review"
	>
		<template #col-title="{ text, expanded: open, toggleExpanded }">
			<button
				type="button"
				:aria-expanded="open"
				:aria-label="`Review ${text}`"
				@click="toggleExpanded"
			>
				{{ open ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row, toggleExpanded }">
			<p class="summary">{{ row.summary }}</p>
			<button
				type="button"
				:disabled="row.state === 'Approved'"
				@click="approve(row.id, () => toggleExpanded())"
			>
				Approve {{ row.title }}
			</button>
		</template>
	</Table>
</template>

<style scoped>
.summary {
	margin: 0 0 8px;
}
:deep(tr[data-kind='detail'] > *) {
	background: light-dark(#f4f4f5, #262625);
}
</style>
```

Press Approve Faster search in the open detail: the state turns Approved and the detail closes. Open Dark theme and approve it too.

## Keyboard

| Key | What it does |
| --- | --- |
| Enter | On a cell of a row with a detail row, opens or closes it |

A key from a control inside the cell or the detail row belongs to that control.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `hasDetail(row)` | Which rows have a detail row. Pass the same function while its answers are the same |
| `expanded`, `defaultExpanded` | The ids of the open rows, detail rows with tree rows and groups |
| `onExpandedChange(value, details)` | Runs when a row opens or closes |

### Methods

| Method | What it does |
| --- | --- |
| `expand(rowId)` | Opens a row. It throws for a row that cannot open |
| `collapse(rowId)` | Closes a row. It throws for a row that cannot open |
| `toggleExpanded(rowId, event?)` | Opens a closed row and closes an open one |
| `collapseAll()` | Closes every row, detail rows too. `expandAll()` leaves detail rows as they are |

### Attributes

- The detail row has `data-kind="detail"`.
- A row with a detail row has `aria-expanded`, and `data-expanded` when it is open.
- The `detail` content receives `row`, `node` and `toggleExpanded`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
