# Angular: Column definitions

[All examples and setup](./examples.md)

## formats

```angular-ts title="formats.ts"
import { ChangeDetectionStrategy, Component } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-column-definitions-formats',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Books and their sales"
			[rows]="books"
			[columns]="columns"
			locale="en-US"
		></table>
	`,
})
export default class BooksTable {
	readonly books = books
	readonly columns = columns
}
```

## layout

```angular-ts title="layout.ts"
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef, type ColumnPinning, type ColumnVisibility } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-column-definitions-layout',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-column-definitions-layout) {
			table {
				table-layout: fixed;
				border-spacing: 0;
				width: max-content;
			}
			col {
				width: var(--table-column-width);
			}
			th {
				position: relative;
			}
			[data-slot='table-resizer'] {
				position: absolute;
				inset-block: 0;
				inset-inline-end: 0;
				width: 7px;
				cursor: col-resize;
				touch-action: none;
				border-inline-end: 1px solid GrayText;
			}
			[data-pinned='start'] {
				position: sticky;
				inset-inline-start: var(--table-pin-offset);
				background: Canvas;
			}
		}
	`,
	template: `
		<div class="angular-column-definitions-layout">
			<div>
				<button uiButton (click)="controller.toggleColumnVisibility('country')">
					{{ visibility()['country'] === false ? 'Show' : 'Hide' }} the country
				</button>
				<button uiButton (click)="controller.pinColumn('name', pinned() ? null : 'start')">
					{{ pinned() ? 'Free' : 'Pin' }} the city
				</button>
				<button uiButton (click)="controller.resetColumnWidths()">Reset the widths</button>
			</div>
			<table
				uiReferenceTable
				aria-label="Cities"
				resizable
				reorderable
				[rows]="cities"
				[columns]="columns"
				[controller]="controller"
				[(columnVisibility)]="visibility"
				[(columnPinning)]="pinning"
			></table>
		</div>
	`,
})
export default class CitiesTable {
	readonly cities = cities
	readonly columns = columns
	readonly controller = createTableController()
	readonly visibility = signal<ColumnVisibility>({})
	readonly pinning = signal<ColumnPinning>({})
	readonly pinned = computed(() => this.pinning().start?.includes('name') ?? false)
}
```
