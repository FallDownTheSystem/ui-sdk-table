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
