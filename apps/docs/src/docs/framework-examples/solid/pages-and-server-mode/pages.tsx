import {
	Pagination,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationList,
	PaginationNext,
	PaginationPrevious,
} from '@ui-sdk/solid/pagination'
import { createSignal, onSettled } from 'solid-js'
import { type ColumnDef, type PageState, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function PagesAndServerModePages() {
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	const [page, setPage] = createSignal<PageState | undefined>({ page: 1, pageSize: 5 })

	return (
		<>
			<Table
				page={page()}
				onPageChange={(next) => setPage(next)}
				rows={invoices}
				columns={columns}
				controller={controller}
				aria-label="Invoices"
			/>
			<Pagination
				aria-label="Pages of the invoices"
				page={view()?.page ?? 1}
				pageCount={view()?.pageCount ?? 1}
				onPageChange={(next) => controller.setPage(next)}
			>
				<PaginationList>
					{({ items }) => (
						<>
							<PaginationItem>
								<PaginationPrevious>Previous</PaginationPrevious>
							</PaginationItem>
							{items.map((item) => (
								<PaginationItem>
									{typeof item === 'number' ? (
										<PaginationLink page={item} />
									) : (
										<PaginationEllipsis />
									)}
								</PaginationItem>
							))}
							<PaginationItem>
								<PaginationNext>Next</PaginationNext>
							</PaginationItem>
						</>
					)}
				</PaginationList>
			</Pagination>
			<p role="status">
				Page {view()?.page} of {view()?.pageCount}, {view()?.rowCount} invoices
			</p>
		</>
	)
}
