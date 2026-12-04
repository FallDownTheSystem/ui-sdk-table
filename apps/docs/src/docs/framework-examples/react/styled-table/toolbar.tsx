'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, TableView } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { Input } from '@ui-sdk/react/input'
import { Toolbar } from '@ui-sdk/react/toolbar'

type Book = { id: string; title: string; author: string; year: number }

const books: Book[] = [
	{ id: 'b1', title: 'The Long Field', author: 'Ines Moreau', year: 2019 },
	{ id: 'b2', title: 'Salt and Iron', author: 'Tom Ashby', year: 2021 },
	{ id: 'b3', title: 'Small Hours', author: 'Ines Moreau', year: 2016 },
	{ id: 'b4', title: 'North Light', author: 'Kai Lund', year: 2023 },
	{ id: 'b5', title: 'The River Road', author: 'Tom Ashby', year: 2012 },
]

const columns: ColumnDef<Book>[] = [
	// The title stays: a person cannot hide it.
	{ id: 'title', header: 'Title', sortable: true, hideable: false },
	{ id: 'author', header: 'Author', sortable: true },
	{ id: 'year', header: 'Year', sortable: true },
]

const firstPage = { page: 1, pageSize: 2 }

const styles = `
.book-shelf {
	container-type: inline-size;
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: 16px;
	inline-size: 100%;
}
.book-shelf :where([role='toolbar'], nav, label) {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8px 12px;
}
.book-shelf label {
	gap: 6px;
	cursor: pointer;
}
.book-shelf input[type='search'] {
	min-inline-size: 0;
	max-inline-size: 100%;
	flex: 1 1 12rem;
}
@container (max-width: 26rem) {
	.book-shelf [role='toolbar'] > :first-child {
		flex: 1 0 100%;
		inline-size: 100%;
	}
}
.book-shelf [data-slot='table'] {
	inline-size: 100%;
}
.book-shelf nav {
	justify-content: flex-end;
}
.book-shelf [data-slot='checkbox'] {
	box-sizing: border-box;
	display: inline-grid;
	place-items: center;
	inline-size: 18px;
	block-size: 18px;
	padding: 0;
	border: 1px solid var(--control-line, GrayText);
	border-radius: 4px;
	background: var(--surface-1, Canvas);
	cursor: pointer;
}
.book-shelf [data-slot='checkbox'][aria-checked='true'] {
	border-color: var(--ink, CanvasText);
	background: var(--ink, CanvasText);
	color: var(--surface-1, Canvas);
}
.book-shelf [aria-checked='true'] [data-slot='checkbox-indicator'] {
	display: grid;
}
.book-shelf [data-slot='checkbox']:focus-visible {
	outline: 2px solid var(--accent-line, Highlight);
	outline-offset: 2px;
}
`

export default function BookToolbar() {
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const page = view?.page ?? 1
	const pageCount = view?.pageCount ?? 1
	return (
		<div className="book-shelf">
			<style>{styles}</style>
			<Toolbar aria-label="Books">
				<Input
					type="search"
					aria-label="Search the books"
					value={view?.search ?? ''}
					onValueChange={(text) => controller.inputSearch(text)}
				/>
				{view?.columns
					.filter((column) => column.hideable !== false)
					.map((column) => (
						<label key={column.id}>
							<Checkbox
								aria-label={column.header ?? column.id}
								checked={view.visibleColumns.includes(column)}
								onCheckedChange={(next) => controller.setColumnVisibility(column.id, next === true)}
							>
								<CheckboxIndicator>
									<svg
										aria-hidden="true"
										width="16"
										height="16"
										viewBox="0 0 16 16"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
									</svg>
								</CheckboxIndicator>
							</Checkbox>
							{column.header}
						</label>
					))}
			</Toolbar>
			<Table
				rows={books}
				columns={columns}
				aria-label="Books"
				controller={controller}
				defaultPage={firstPage}
			/>
			<nav aria-label="Pages of the books">
				<Button disabled={page === 1} onClick={() => controller.setPage(page - 1)}>
					Previous
				</Button>
				<span role="status">
					Page {page} of {pageCount}
				</span>
				<Button disabled={page === pageCount} onClick={() => controller.setPage(page + 1)}>
					Next
				</Button>
			</nav>
		</div>
	)
}
