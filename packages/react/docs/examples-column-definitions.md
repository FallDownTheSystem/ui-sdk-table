# React: Column definitions

[All examples and setup](./examples.md)

## formats

```tsx title="formats.tsx"
'use client'

import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'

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

export default function Formats() {
	return <Table rows={books} columns={columns} aria-label="Books and their sales" locale="en-US" />
}
```

## layout

```tsx title="layout.tsx"
'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, ColumnPinning, ColumnVisibility } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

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

const styles = `
.demo-column-definitions-layout { max-inline-size: 100%; overflow: auto; }
.demo-column-definitions-layout table { table-layout: fixed; }
.demo-column-definitions-layout col { width: var(--table-column-width, auto); }
.demo-column-definitions-layout th { position: relative; }
.demo-column-definitions-layout [data-pinned='start'] {
 position: sticky;
 inset-inline-start: var(--table-pin-offset, 0);
 background: Canvas;
 z-index: 1;
}
.demo-column-definitions-layout [data-slot='table-resizer'] {
 position: absolute;
 inset-block: 0;
 inset-inline-end: 0;
 inline-size: 8px;
 cursor: col-resize;
 touch-action: none;
 border-inline-end: 1px solid GrayText;
}
`

export default function Layout() {
	const [controller] = useState(createTableController)
	const [visibility, setVisibility] = useState<ColumnVisibility>({})
	const [pinning, setPinning] = useState<ColumnPinning>({})
	const pinned = pinning.start?.includes('name')
	return (
		<div className="demo-column-definitions-layout">
			<style>{styles}</style>
			<div>
				<Button onClick={() => controller.toggleColumnVisibility('country')}>
					{visibility.country === false ? 'Show' : 'Hide'} the country
				</Button>
				<Button onClick={() => controller.pinColumn('name', pinned ? null : 'start')}>
					{pinned ? 'Free' : 'Pin'} the city
				</Button>
				<Button onClick={() => controller.resetColumnWidths()}>Reset the widths</Button>
			</div>
			<Table
				rows={cities}
				columns={columns}
				aria-label="Cities"
				controller={controller}
				columnVisibility={visibility}
				onColumnVisibilityChange={setVisibility}
				columnPinning={pinning}
				onColumnPinningChange={setPinning}
				resizable
				reorderable
			/>
		</div>
	)
}
```
