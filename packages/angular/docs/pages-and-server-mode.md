# Pages and server mode

Show the rows a page at a time, and take the rows, the pages, the sort and the filters from a server.

## Pages

A `page` state of `{ page, pageSize }` shows one page of the rows. Without it, the table shows every row. The page counts from 1.

```angular-ts title="pages.ts"
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import {
	Pagination,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationList,
	PaginationNext,
	PaginationPrevious,
} from '@ui-sdk/angular/pagination'
import { type ColumnDef, type PageState, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Invoice = { id: string; number: string; client: string; amount: number }

const CLIENTS = ['Northway', 'Sola', 'Arc', 'Brightline', 'Kestrel']
const invoices: Invoice[] = Array.from({ length: 23 }, (_, index) => ({
	id: `i${index + 1}`,
	number: `INV-${String(1001 + index)}`,
	client: CLIENTS[index % CLIENTS.length] ?? '',
	amount: 400 + ((index * 137) % 900),
}))

const columns: ColumnDef<Invoice>[] = [
	{ id: 'number', header: 'Invoice' },
	{ id: 'client', header: 'Client', sortable: true },
	{ id: 'amount', header: 'Amount', sortable: true, format: 'integer' },
]

@Component({
	selector: 'app-pages-and-server-mode-pages',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		Pagination,
		PaginationEllipsis,
		PaginationItem,
		PaginationLink,
		PaginationList,
		PaginationNext,
		PaginationPrevious,
		Table,
	],
	template: `
		<table
			uiReferenceTable
			aria-label="Invoices"
			[rows]="invoices"
			[columns]="columns"
			[controller]="controller"
			[(page)]="page"
		></table>
		<nav
			uiPagination
			aria-label="Pages of the invoices"
			[page]="view()?.page ?? 1"
			[pageCount]="view()?.pageCount ?? 1"
			(pageChange)="controller.setPage($event)"
		>
			<ul uiPaginationList #list="uiPaginationList">
				<li uiPaginationItem><button uiPaginationPrevious>Previous</button></li>
				@for (item of list.state().items; track item) {
					<li uiPaginationItem>
						@if (typeof item === 'number') {
							<button uiPaginationLink [page]="item"></button>
						} @else {
							<span uiPaginationEllipsis></span>
						}
					</li>
				}
				<li uiPaginationItem><button uiPaginationNext>Next</button></li>
			</ul>
		</nav>
		<p role="status">
			Page {{ view()?.page }} of {{ view()?.pageCount }}, {{ view()?.rowCount }} invoices
		</p>
	`,
})
export default class InvoicesTable {
	readonly invoices = invoices
	readonly columns = columns
	readonly controller = createTableController()
	readonly page = signal<PageState>({ page: 1, pageSize: 5 })
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
```

Press 3 or Next to go to another page. The line under the pages says where you are: page 3 of 5, 23 invoices.

- The controls of the pages read the view: `page`, `pageCount`, `rowCount` and `pageSize`. The `Pagination` component of UI SDK draws them.
- `setPage`, `nextPage`, `previousPage`, `firstPage` and `lastPage` move. `setPageSize(size)` starts again from the first page, and `setPageSize(null)` shows every row.
- A new search starts on the first page.
- What the pages count is `pageUnit` of the view: `rows`, `groups` (each group, with its rows on the page of the group), `parents` (each top-level row, with its child rows on its page) or `mixed`.

## Rows from a server

```angular-ts title="server.ts"
import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	effect,
	inject,
	signal,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef, type PageState, type SortRule, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Person = { id: string; name: string; score: number }

// A server in this file: 40 people, sorted and cut into pages after a short wait.
const PEOPLE: Person[] = Array.from({ length: 40 }, (_, index) => ({
	id: `p${index + 1}`,
	name: `Person ${index + 1}`,
	score: (index * 37) % 100,
}))

function fetchPeople(sort: readonly SortRule[], page: PageState) {
	const [rule] = sort
	const sorted = rule
		? PEOPLE.toSorted((a, b) => {
				const order = rule.id === 'score' ? a.score - b.score : a.name.localeCompare(b.name)
				return rule.desc ? -order : order
			})
		: PEOPLE
	const start = (page.page - 1) * page.pageSize
	return new Promise<{ rows: Person[]; total: number }>((resolve) =>
		setTimeout(
			() => resolve({ rows: sorted.slice(start, start + page.pageSize), total: PEOPLE.length }),
			200,
		),
	)
}

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'score', header: 'Score', sortable: true, format: 'integer' },
]

@Component({
	selector: 'app-pages-and-server-mode-server',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<table
			uiReferenceTable
			aria-label="People from a server"
			manualSort
			manualPage
			[rows]="rows()"
			[columns]="columns"
			[controller]="controller"
			[rowCount]="total()"
			[loading]="loading()"
			[(sort)]="sort"
			[(page)]="page"
		></table>
		<div>
			<button uiButton [disabled]="(view()?.page ?? 1) <= 1" (click)="controller.previousPage()">
				Previous
			</button>
			<button
				uiButton
				[disabled]="(view()?.page ?? 1) >= (view()?.pageCount ?? 1)"
				(click)="controller.nextPage()"
			>
				Next
			</button>
			<span role="status">
				@if (loading()) {
					Loading
				} @else {
					Page {{ view()?.page }} of {{ view()?.pageCount }}
				}
			</span>
		</div>
	`,
})
export default class PeopleFromServer {
	readonly columns = columns
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)
	readonly sort = signal<readonly SortRule[]>([])
	readonly page = signal<PageState>({ page: 1, pageSize: 5 })
	readonly rows = signal<Person[]>([])
	readonly total = signal<number | undefined>(undefined)
	readonly loading = signal(false)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))

		// The sort and the page are requests: each change asks the server again.
		effect((onCleanup) => {
			let current = true
			onCleanup(() => (current = false))
			this.loading.set(true)
			void fetchPeople(this.sort(), this.page()).then((answer) => {
				if (!current) return
				this.rows.set(answer.rows)
				this.total.set(answer.total)
				this.loading.set(false)
			})
		})
	}
}
```

Press Score to sort, or Next for the next page. The table asks for nothing itself: the app watches the sort and the page, asks its server, and passes the rows that come back.

Three options tell the table that a server did the work:

- `manualSort`: the rows come in sort order. The table does not sort them. The `sort` state still changes, so the app knows what to ask for.
- `manualFilter`: the rows come with the search and the filters applied. The table does not filter them.
- `manualPage`: the rows are one page. The table shows them all, and the pages come from `rowCount`, the number of rows the server has after its filter.

A manual stage keeps the state: the sort, the filter and the page are requests to the owner.

- Without `rowCount`, a full page has a next page and a page that is not full is the last. An empty page after the first then sends the table one page back, so keep the rows of the page before, or set `loading`, while a page loads. `lastPage` needs the count.
- A step to the page that the table is on reports no change, so a listener that loads rows does not load them twice.
- `loading` tells assistive technology that rows are on their way (`aria-busy`), and the table keeps its rows. Without rows, the reference table shows its `loading` content.
- Every other feature works on the rows that the table has: an export, the totals and "select all" are of the page. Give `totals` for the totals of the server, and `facets` for the choices of every row of a filter control.
- With `manualPage`, a change of the page, the sort or the filter empties the history of a sheet.

## Load more while the person scrolls

A feed, a log or search results often have no pages: the server sends a first part of the rows, and more after the last one when the person scrolls down. Give the table `hasMore`, whether the server has more rows, and handle `onLoadMore`. The app holds the cursor: the count of its rows, or the id of the last one.



```ts
hasMore: true,
manualSort: true,
onLoadMore: ({ rowCount, lastRowId }) => loadAfter(lastRowId),
```

- **When it asks.** When the end of the rows comes within one frame of the scroll frame: the frame of `rowWindow`, or the page. A first answer that does not fill the frame is followed by more asks until it does. An end more than one frame above the top of the frame, a page scrolled on past the table, asks nothing.
- **Once for each end.** The table asks once, and again only when other rows came. It asks nothing while `loading` is true, so set it while rows load. After a load that failed or brought no rows, call `loadMore()` of the controller, for example from a Retry button.
- **Ask from code.** `loadMore()` asks now, through `onLoadMore` with the same details, also for an end that the table asked for already. An agent has it as an action. It throws when `hasMore` is not true or `loading` is true, with the reason.
- **A new list.** A new sort, filter or grouping scrolls the frame up to the top of the table. Replace the rows then, and drop an answer that a newer request overtook, as with pages. After a sort with `manualSort` or a filter with `manualFilter`, the table asks for nothing until other rows come: the end of the old rows is no end of the new list. A sort, a filter or a grouping of the table itself keeps the rows, and asks again when their end is near.
- **Focus and place.** Rows that you append come after the rows in view, so nothing moves, and the active cell stays on its row. With `rowWindow`, the window renders only the rows near the frame.
- **The count.** While `hasMore` is true, `aria-rowcount` is -1: the count is not known. After the last rows it counts the rows again.
- **What the table has.** As with `manualPage`, the rows are a part of the rows of the server: a formula cannot name a cell, a new sort or filter empties the history of a sheet, and an export, the totals and "select all" are of the rows that came. Closed groups or a filter of the table itself keep the body short, so the table asks for rows until `hasMore` is false: let the server filter and group.
- `hasMore` and `manualPage` are two answers to one question, and the table throws for both together. It throws for `hasMore` with a `page` of its own too (`page`, `defaultPage` or `setPageSize`): a page shows a part of the rows that came, so its end is always near, and the table would ask for every row of the server.

## Names

- **Types:** `PageUnit`, `ColumnFacetsSource`, `TableTotalsSource`, `TableLoadMoreDetails` (`rowCount`, the count of `rows`, and `lastRowId`, the id of the last one, for a cursor).

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Rows tiles](https://ui-sdk-table.fdts.dev/sink?only=rows) and the [Server tiles](https://ui-sdk-table.fdts.dev/sink?only=server) of the sink.
