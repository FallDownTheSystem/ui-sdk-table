# Pinned and sticky rows

Keep rows, the header and the footer at an edge of the frame while the other rows scroll.

Pinned rows are for what a person wants to see at all times: a starred product, their own place on a leaderboard, an "Other" line at the bottom. Sticky header and footer rows keep the column names and the totals in view. Turn them on with `rowPinning`, `stickyHeader` and `stickyFooter`.

```vue title="pinned.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef, type RowPinning } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Product = { id: string; name: string; stock: number }

const products: Product[] = [
	{ id: 'p1', name: 'Oat milk', stock: 42 },
	{ id: 'p2', name: 'Rye bread', stock: 8 },
	{ id: 'p3', name: 'Green tea', stock: 120 },
	{ id: 'p4', name: 'Dark coffee', stock: 3 },
	{ id: 'p5', name: 'Honey', stock: 27 },
	{ id: 'p6', name: 'Rice', stock: 64 },
	{ id: 'p7', name: 'Lentils', stock: 15 },
	{ id: 'p8', name: 'Olive oil', stock: 22 },
	{ id: 'p9', name: 'Sea salt', stock: 90 },
	{ id: 'p10', name: 'Oats', stock: 37 },
]

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', sortable: true },
	{ id: 'stock', header: 'In stock', sortable: true, format: 'integer' },
]

const controller = createTableController()
const pinning = shallowRef<RowPinning>({ top: ['p4'] })
</script>

<template>
	<!-- The frame scrolls. The header and the pinned rows stay at its top. -->
	<div class="frame">
		<Table
			v-model:row-pinning="pinning"
			:rows="products"
			:columns="columns"
			:controller="controller"
			sticky-header
			aria-label="Products, the pinned ones on top"
		>
			<template #col-name="{ row, text, pinned }">
				<button
					type="button"
					:aria-pressed="!!pinned"
					:aria-label="`Pin ${text} to the top`"
					@click="controller.pinRow(row.id, pinned ? null : 'top')"
				>
					{{ pinned ? '★' : '☆' }}
				</button>
				{{ text }}
			</template>
		</Table>
	</div>
</template>

<style scoped>
.frame {
	max-block-size: 230px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}

/* What sticks needs a background of its own, so the rows that scroll under it do not show through. */
.frame :deep(tr[data-sticky] > *) {
	background: light-dark(#fff, #1a1a19);
}
</style>
```

Press the star before Honey to pin it. It moves to the top with Dark coffee, and a sort leaves both there.

## What it does

- **Pinned rows.** `rowPinning` holds the ids of the rows that stay at the top or the bottom edge, in order.
- **Out of the list.** A sort, a filter or a page does not move or hide a pinned row.
- **Totals.** The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.
- **Sticky header and footer.** `stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll.
- **Marks, not styles.** The rows get `data-sticky` with their edge; your style makes them stick.

## Use it

### Pin rows

`rowPinning` is `{ top?: ids, bottom?: ids }`. Start with `defaultRowPinning`, or hold it yourself with `rowPinning` and `onRowPinningChange` ([State and events](./state-and-events.md)).

```ts
defaultRowPinning: { top: ['p4'], bottom: ['other'] }
```

A row with child rows cannot be pinned.

### Make them stick

A pinned row has `data-pinned` and `data-sticky` with its edge. Style it as a sticky row, in a frame with a height limit and `overflow: auto`:

```css
[data-slot='table'] tr[data-sticky] > * {
	position: sticky;
	z-index: 2;
	background: Canvas;
}
[data-slot='table'] tr[data-sticky='top'] > * {
	inset-block-start: var(--table-sticky-offset, 0);
}
[data-slot='table'] tr[data-sticky='bottom'] > * {
	inset-block-end: var(--table-sticky-offset, 0);
}
```

The full rules, with pinned columns, are in [Styling](./styling.md#sticky-rows-and-pinned-columns).

### Let a person pin

Custom [cell content](./cells-and-slots.md) receives `pinned`, the edge of the row or nothing. A button calls `controller.pinRow(rowId, 'top' | 'bottom' | null)`.

## Pin to the bottom

Rows in `bottom` stay below the others, in their order. A sort leaves them there.

```vue title="bottom.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Source = { id: string; name: string; visits: number }

const sources: Source[] = [
	{ id: 'search', name: 'Search', visits: 5120 },
	{ id: 'social', name: 'Social', visits: 2310 },
	{ id: 'mail', name: 'Newsletter', visits: 1870 },
	{ id: 'ads', name: 'Ads', visits: 960 },
	{ id: 'direct', name: 'Direct', visits: 3400 },
	{ id: 'other', name: 'Other', visits: 410 },
]

const columns: ColumnDef<Source>[] = [
	{ id: 'name', header: 'Source', sortable: true },
	{ id: 'visits', header: 'Visits', sortable: true, format: 'integer' },
]
</script>

<template>
	<!-- Other is no source of its own: it stays at the bottom, whatever the sort. -->
	<Table
		:rows="sources"
		:columns="columns"
		:default-row-pinning="{ bottom: ['other'] }"
		locale="en-US"
		aria-label="Visits by source"
	/>
</template>

<style scoped>
:deep(tr[data-pinned='bottom'] > *) {
	border-block-start: 2px solid light-dark(#a1a1aa, #52525b);
	font-style: italic;
}
</style>
```

Sort by Visits, then sort again: the sources change order, and Other stays at the bottom in italics.

## Pin from code

`controller.pinRow(rowId, 'top' | 'bottom' | null)` pins and frees a row. A row pinned at one edge moves to the other; a row that is at that edge already keeps its place. It throws for a row with child rows and for an edge that is not `top`, `bottom` or `null`.

```ts
controller.pinRow('rome', 'top')
controller.pinRow('rome', null)
```

```vue title="from-code.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef, type RowPinning } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type City = { id: string; name: string; temp: number }

const cities: City[] = [
	{ id: 'oslo', name: 'Oslo', temp: -3 },
	{ id: 'rome', name: 'Rome', temp: 14 },
	{ id: 'cairo', name: 'Cairo', temp: 24 },
	{ id: 'lima', name: 'Lima', temp: 22 },
	{ id: 'seoul', name: 'Seoul', temp: 4 },
]

const columns: ColumnDef<City>[] = [
	{ id: 'name', header: 'City', sortable: true },
	{
		id: 'temp',
		header: 'Temperature',
		sortable: true,
		format: 'integer',
		formatOptions: { suffix: ' °C' },
	},
]

const controller = createTableController()
const pinning = shallowRef<RowPinning>({})
const chosen = shallowRef('rome')
</script>

<template>
	<div role="toolbar" aria-label="Pin a city" class="buttons">
		<select v-model="chosen" aria-label="City">
			<option v-for="city in cities" :key="city.id" :value="city.id">{{ city.name }}</option>
		</select>
		<button type="button" @click="controller.pinRow(chosen, 'top')">Pin to top</button>
		<button type="button" @click="controller.pinRow(chosen, 'bottom')">Pin to bottom</button>
		<button type="button" @click="controller.pinRow(chosen, null)">Free</button>
	</div>
	<Table
		v-model:row-pinning="pinning"
		:rows="cities"
		:columns="columns"
		:controller="controller"
		aria-label="Weather of cities"
	/>
	<p>
		<code>rowPinning</code>: top {{ pinning.top?.join(', ') || 'none' }}, bottom
		{{ pinning.bottom?.join(', ') || 'none' }}
	</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
:deep(tr[data-pinned] > *) {
	background: light-dark(#fef9c3, #453817);
}
</style>
```

Choose Lima and press Pin to bottom: Lima moves to the end and the line reads bottom lima. Press Pin to top: Lima moves to the top. Press Free: it goes back to its place.

## Sticky header and footer

`stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll. The rows get `data-sticky` (`top` for the header, `bottom` for the footer); the style makes them stick, as for pinned rows. The footer is there when a column has an `aggregate` ([Groups and totals](./groups-and-totals.md)).

```vue title="sticky.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Expense = { id: string; date: string; item: string; amount: number }

const items = ['Train', 'Hotel', 'Lunch', 'Taxi', 'Coffee', 'Museum']
const expenses: Expense[] = Array.from({ length: 12 }, (_, index) => ({
	id: `e${index + 1}`,
	date: `2026-10-${String(index + 3).padStart(2, '0')}`,
	item: items[index % items.length] ?? '',
	amount: [84, 129, 18.5, 32, 4.2, 15][index % 6] ?? 0,
}))

const columns: ColumnDef<Expense>[] = [
	{ id: 'date', header: 'Date' },
	{ id: 'item', header: 'Item' },
	{
		id: 'amount',
		header: 'Amount',
		format: 'currency',
		formatOptions: { currency: 'EUR', showUnit: true },
		aggregate: 'sum',
	},
]
</script>

<template>
	<div class="frame">
		<Table
			:rows="expenses"
			:columns="columns"
			sticky-header
			sticky-footer
			locale="en-US"
			aria-label="Expenses of a trip"
		/>
	</div>
</template>

<style scoped>
.frame {
	max-block-size: 220px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
/* The table marks the rows with data-sticky; this style makes them stick. */
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	z-index: 2;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep(tr[data-sticky='top'] > *) {
	inset-block-start: var(--table-sticky-offset, 0);
}
.frame :deep(tr[data-sticky='bottom'] > *) {
	inset-block-end: var(--table-sticky-offset, 0);
	font-weight: 600;
}
</style>
```

Scroll the expenses: the header stays at the top and the total of 565.40 euros stays at the bottom of the frame.

## Pinned rows and totals

A filter or a page does not hide a pinned row. The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.

```vue title="totals.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Seller = { id: string; name: string; region: string; sales: number }

const sellers: Seller[] = [
	{ id: 's1', name: 'Ana', region: 'North', sales: 120 },
	{ id: 's2', name: 'Ben', region: 'South', sales: 95 },
	{ id: 's3', name: 'Chen', region: 'North', sales: 140 },
	{ id: 's4', name: 'Dora', region: 'South', sales: 60 },
	{ id: 's5', name: 'Eli', region: 'North', sales: 80 },
]

const columns: ColumnDef<Seller>[] = [
	{ id: 'name', header: 'Seller' },
	{ id: 'region', header: 'Region' },
	{ id: 'sales', header: 'Sales', format: 'integer', aggregate: 'sum' },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Region" class="buttons">
		<button type="button" @click="controller.setSearch('North')">Only North</button>
		<button type="button" @click="controller.setSearch('')">Every region</button>
		<span>Search: {{ view?.search || 'none' }}</span>
	</div>
	<!-- Dora is pinned: she stays in view, and counts in the total only when the filter lets her through. -->
	<Table
		:rows="sellers"
		:columns="columns"
		:controller="controller"
		:default-row-pinning="{ top: ['s4'] }"
		aria-label="Sales by seller, Dora pinned"
	/>
</template>

<style scoped>
.buttons {
	display: flex;
	align-items: center;
	gap: 8px;
}
:deep(tr[data-pinned] > *) {
	background: light-dark(#fef9c3, #453817);
}
:deep(tr[data-kind='footer'] > *) {
	font-weight: 600;
}
</style>
```

Press Only North: Dora of South stays in view at the top, and the total drops from 495 to 340, without her 60.

## Examples

### Your place on a leaderboard

A leaderboard of forty players where your own row is pinned to the bottom, so it stays in view however far you scroll, under a sticky header.

```vue title="leaderboard.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Player = { id: string; rank: number; name: string; points: number }

const NAMES = ['Kira', 'Lio', 'Maya', 'Nico', 'Oda', 'Pax', 'Quin', 'Rhea', 'Sami', 'Tao', 'Uma']
const players: Player[] = Array.from({ length: 40 }, (_, index) => ({
	id: index === 26 ? 'me' : `p${index + 1}`,
	rank: index + 1,
	name: index === 26 ? 'You' : `${NAMES[index % NAMES.length]} ${index + 1}`,
	points: 9800 - index * 173,
}))

const columns: ColumnDef<Player>[] = [
	{ id: 'rank', header: 'Rank', format: 'integer' },
	{ id: 'name', header: 'Player' },
	{ id: 'points', header: 'Points', format: 'integer' },
]
</script>

<template>
	<!-- Your own row stays at the bottom of the frame while the others scroll. -->
	<div class="frame">
		<Table
			:rows="players"
			:columns="columns"
			:default-row-pinning="{ bottom: ['me'] }"
			sticky-header
			locale="en-US"
			aria-label="Leaderboard of the week"
		/>
	</div>
</template>

<style scoped>
.frame {
	max-block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	z-index: 2;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep(tr[data-sticky='top'] > *) {
	inset-block-start: var(--table-sticky-offset, 0);
}
.frame :deep(tr[data-sticky='bottom'] > *) {
	inset-block-end: var(--table-sticky-offset, 0);
	background: light-dark(#e0f2fe, #223758);
	font-weight: 600;
}
</style>
```

Scroll the leaderboard: the blue row You at rank 27 stays at the bottom of the frame, and rank 26 is followed by rank 28 in the list.

### Watchlist on every page

A paged list of stocks where a star pins a stock to the top. A page does not hide a pinned row, so a starred stock shows on every page.

```vue title="watchlist.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Stock = { id: string; symbol: string; name: string; change: number }

const stocks: Stock[] = [
	['ACME', 'Acme Tools', 1.2],
	['BOLT', 'Bolt Energy', -0.8],
	['CORA', 'Cora Foods', 0.4],
	['DUNE', 'Dune Travel', -2.1],
	['ELMO', 'Elmo Toys', 3.5],
	['FERN', 'Fern Garden', 0.0],
	['GALE', 'Gale Wind', 1.9],
	['HALO', 'Halo Health', -0.3],
	['IRIS', 'Iris Optics', 0.7],
].map(([symbol, name, change]) => ({
	id: String(symbol),
	symbol: String(symbol),
	name: String(name),
	change: Number(change),
}))

const columns: ColumnDef<Stock>[] = [
	{ id: 'symbol', header: 'Symbol', sortable: true },
	{ id: 'name', header: 'Company', sortable: true },
	{
		id: 'change',
		header: 'Change',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' %' },
	},
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<Table
		:rows="stocks"
		:columns="columns"
		:controller="controller"
		:default-page="{ page: 1, pageSize: 4 }"
		aria-label="Stocks, starred ones on every page"
	>
		<template #col-symbol="{ row, text, pinned }">
			<button
				type="button"
				:aria-pressed="!!pinned"
				:aria-label="`Star ${text}`"
				@click="controller.pinRow(row.id, pinned ? null : 'top')"
			>
				{{ pinned ? '★' : '☆' }}
			</button>
			{{ text }}
		</template>
	</Table>
	<div class="pages">
		<button type="button" @click="controller.previousPage()">Previous</button>
		<span>Page {{ view?.page }} of {{ view?.pageCount }}</span>
		<button type="button" @click="controller.nextPage()">Next</button>
	</div>
</template>

<style scoped>
.pages {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-block-start: 8px;
}
:deep(tr[data-pinned] > *) {
	background: light-dark(#fef9c3, #453817);
}
</style>
```

Press the star before ELMO on page 2, then press Previous: ELMO stays at the top of page 1 too.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `rowPinning`, `defaultRowPinning` | The rows that stay at an edge: `{ top?: ids, bottom?: ids }` |
| `onRowPinningChange(value, details)` | Runs when a row is pinned or freed |
| `stickyHeader` | Keeps the header rows at the top of the scroll frame. Defaults to false |
| `stickyFooter` | Keeps the footer row at the bottom of the scroll frame. Defaults to false |

### Methods

| Method | What it does |
| --- | --- |
| `pinRow(rowId, edge)` | Pins a row to `'top'` or `'bottom'`, or frees it with `null` |

### Attributes

- A pinned row has `data-pinned` and `data-sticky` with its edge.
- A sticky header row has `data-sticky="top"`, a sticky footer row `data-sticky="bottom"`.
- Cell content receives `pinned`.

### Names

- **Types:** `RowPin`, `RowPinning`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
