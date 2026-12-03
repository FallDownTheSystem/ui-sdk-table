# Column definitions

Say what each column shows, how its value becomes text, and how a person can change its place and width.

A column is a plain object of the type `ColumnDef<Row>`. The table reads the list in its order. A person can hide, [move](./column-reorder.md), [resize](./column-resize.md) and [pin](./column-pinning.md) columns when the columns allow it, and your app can [control each state](./state-and-events.md).

```vue title="formats.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from 'ui-sdk-table-vue'

type Book = {
	id: string
	title: string
	author: { first: string; last: string }
	price: number
	sold: number
	share: number
	published: string
}

const books: Book[] = [
	{
		id: 'b1',
		title: 'The River Road',
		author: { first: 'Ada', last: 'Lindqvist' },
		price: 18.5,
		sold: 12480,
		share: 0.312,
		published: '2024-03-14',
	},
	{
		id: 'b2',
		title: 'Small Hours',
		author: { first: 'Tomas', last: 'Reyes' },
		price: 24,
		sold: 8120,
		share: 0.203,
		published: '2023-09-02',
	},
	{
		id: 'b3',
		title: 'Salt and Iron',
		author: { first: 'Maya', last: 'Okafor' },
		price: 15.75,
		sold: 19400,
		share: 0.485,
		published: '2025-01-20',
	},
]

const columns: ColumnDef<Book>[] = [
	{ id: 'title', header: 'Title', sortable: true },
	// A value that is not one property of the row comes from a function.
	{
		id: 'author',
		header: 'Author',
		sortable: true,
		value: (book) => `${book.author.last}, ${book.author.first}`,
	},
	{
		id: 'published',
		header: 'Published',
		sortable: true,
		format: 'date',
		formatOptions: { dateStyle: 'medium', timeZone: 'UTC' },
	},
	// A header group: one header above the columns that it holds.
	{
		id: 'sales',
		header: 'Sales',
		columns: [
			{ id: 'sold', header: 'Copies', sortable: true, format: 'integer' },
			{
				id: 'price',
				header: 'Price',
				sortable: true,
				format: 'currency',
				formatOptions: { currency: 'USD', showUnit: true },
			},
			{
				id: 'share',
				header: 'Share',
				sortable: true,
				format: 'percentage',
				formatOptions: { showUnit: true, maximumFractionDigits: 1 },
			},
		],
	},
]
</script>

<template>
	<Table :rows="books" :columns="columns" locale="en-US" aria-label="Books and their sales" />
</template>
```

Press a header to sort by it. Copies, Price and Share sit under one header group, Sales. The dates and the numbers are text of the en-US locale.

## The value of a cell

- `id` names the column. Without `key` and `value`, it is also the property of the row that holds the value.
- `key` names another property of the row.
- `value(row)` computes the value. It wins over `key`. A sort, a filter, a search and a total read this value.
- `header` is the text of the header cell. Without it, the header shows the id.
- `columns` makes the column a header group: one header cell above the columns that it holds. A header group holds no cells. Its id in `columnVisibility` hides all of its columns.

## Formats

`format` decides how a value becomes text. Without it, the value is shown as it is. The names are `text`, `integer`, `decimal`, `number`, `currency`, `percentage`, `date`, `time`, `datetime`, `url`, `email`, `boolean`, `truncate`, `relativeTime` and `period`.

`formatOptions` fine-tunes the format:

- `currency` takes `currency` (an ISO code) and needs `showUnit: true` to show the sign. Without `showUnit`, the number is a plain decimal.
- `percentage` reads 0.25 as 25 %. `scale: 'percent'` reads 25 as 25 %. It needs `showUnit: true` to show the percent sign.
- `date` and `datetime` take the options of `Intl.DateTimeFormat`, such as `dateStyle` and `timeZone`.
- Every format takes `prefix`, `suffix` and `locale`, and the texts for an empty value (`nullValue`, `emptyValue`).

The `locale` option of the table is the locale of every format. A cell carries the name of its format as `data-format`, for a style that aligns numbers to the end.

## Width, order and pins

```vue title="layout.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	createTableController,
	Table,
	type ColumnDef,
	type ColumnPinning,
	type ColumnVisibility,
} from 'ui-sdk-table-vue'
import { shallowRef } from 'vue'

type City = { id: string; name: string; country: string; people: number; area: number }

const cities: City[] = [
	{ id: 'c1', name: 'Lisbon', country: 'Portugal', people: 545000, area: 100 },
	{ id: 'c2', name: 'Vienna', country: 'Austria', people: 1982000, area: 415 },
	{ id: 'c3', name: 'Oslo', country: 'Norway', people: 709000, area: 454 },
]

const columns: ColumnDef<City>[] = [
	// A city has no name to hide: the column stays.
	{ id: 'name', header: 'City', width: 140, hideable: false },
	{ id: 'country', header: 'Country', width: 140 },
	{ id: 'people', header: 'People', width: 130, format: 'integer' },
	{ id: 'area', header: 'Area, km²', width: 130, format: 'integer' },
]

const controller = createTableController()
const visibility = shallowRef<ColumnVisibility>({})
const pinning = shallowRef<ColumnPinning>({})
</script>

<template>
	<div>
		<Button @click="controller.toggleColumnVisibility('country')">
			{{ visibility.country === false ? 'Show' : 'Hide' }} the country
		</Button>
		<Button @click="controller.pinColumn('name', pinning.start?.includes('name') ? null : 'start')">
			{{ pinning.start?.includes('name') ? 'Free' : 'Pin' }} the city
		</Button>
		<Button @click="controller.resetColumnWidths()">Reset the widths</Button>
	</div>
	<Table
		v-model:column-visibility="visibility"
		v-model:column-pinning="pinning"
		:rows="cities"
		:columns="columns"
		:controller="controller"
		resizable
		reorderable
		aria-label="Cities"
	/>
</template>
```

Drag the edge of a header to resize a column, or drag a header to move it. Press the buttons to hide the country and to pin the city. The page can scroll the table sideways, and a pinned city stays.

A person can change the place and the width of a column when the table or the column allows it. Each has a page of its own:

- [Column resize](./column-resize.md): `resizable`, and `width`, `minWidth` and `maxWidth` of a column, in pixels.
- [Column reorder](./column-reorder.md): `reorderable`, and `lead: true` for a column that stays before every other column, such as the checkbox of a row.
- [Column pinning](./column-pinning.md): columns that stay at the start or the end edge while the rest scrolls.

`resizable` and `reorderable` on the table hold for every column, and the same keys on a column say otherwise for that column. `hideable: false` keeps a column in view.

The state of the columns:

| State | Value | Change |
| --- | --- | --- |
| `columnVisibility` | `{ [columnId]: false }` hides a column | `setColumnVisibility`, `toggleColumnVisibility`, `showAllColumns`, `hideAllColumns` |
| `columnOrder` | Column ids in display order. Columns that are not listed come after them, in definition order | `moveColumn`, `setColumnOrder`, a drag ([Column reorder](./column-reorder.md)) |
| `columnWidths` | `{ [columnId]: pixels }` | `setColumnWidth`, a drag. `columnWidthsCommit` runs once when a drag ends ([Column resize](./column-resize.md)) |
| `columnPinning` | `{ start?: ids, end?: ids }` | `pinColumn(id, 'start' \| 'end' \| null)` ([Column pinning](./column-pinning.md)) |

## Back to the start

`controller.hideAllColumns()` hides every column that can be hidden, in one change. A column with `hideable: false` and a `lead` column stay. The first column in view stays when no other would.

`resetColumnVisibility()` brings the hidden columns back to what the table started with: its `defaultColumnVisibility` prop, else every column in view. It reports the reason `reset`. [`resetColumnOrder()`](./column-reorder.md#move-from-code) and [`resetColumnPinning()`](./column-pinning.md#pin-from-code) do the same for the order and the pins, and [`resetColumnWidths()`](./column-resize.md#resize-from-code) takes every width away.

A `columnVisibility` value that hides every column gives a table without columns. The table does not correct the state of its owner.

## Keys

Enter sorts a column that is `sortable`, from its header cell. The keys that move a column are on [Column reorder](./column-reorder.md#keyboard), and the keys that resize one on [Column resize](./column-resize.md#keyboard).

## Attributes and CSS variables

- `data-column` on every cell, with the column id. `data-format` on every cell of a column with a format.
- The attributes of a pinned column, a moved column and a resized column are on their pages: [pinning](./column-pinning.md#attributes), [reorder](./column-reorder.md#attributes) and [resize](./column-resize.md#attributes).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=columns).

## Keep going

- [Cells and slots](./cells-and-slots.md) puts your own content in a cell.
- [Styling](./styling.md) lists every attribute that a style reads.
