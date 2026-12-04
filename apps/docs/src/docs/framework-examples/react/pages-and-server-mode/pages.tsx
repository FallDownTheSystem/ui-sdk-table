'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, PageState, TableView } from '@ui-sdk-table/core'
import {
	Pagination,
	PaginationList,
	PaginationItem,
	PaginationPrevious,
	PaginationNext,
	PaginationLink,
	PaginationEllipsis,
} from '@ui-sdk/react/pagination'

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

const initialPage: PageState | undefined = { page: 1, pageSize: 5 }

export default function Pages() {
	const [page, setPage] = useState<PageState | undefined>(initialPage)
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	return (
		<>
			<Table
				rows={invoices}
				columns={columns}
				aria-label="Invoices"
				controller={controller}
				page={page}
				onPageChange={setPage}
			/>
			{view && (
				<>
					<Pagination
						aria-label="Pages of the invoices"
						page={view.page}
						pageCount={view.pageCount}
						onPageChange={(next) => controller.setPage(next)}
					>
						<PaginationList>
							{({ items }) => (
								<>
									<PaginationItem>
										<PaginationPrevious>Previous</PaginationPrevious>
									</PaginationItem>
									{items.map((item) => (
										<PaginationItem key={item}>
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
						Page {view.page} of {view.pageCount}, {view.rowCount} invoices
					</p>
				</>
			)}
		</>
	)
}
