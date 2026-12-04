'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, PageState, SortRule, TableView } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Person = { id: string; name: string; score: number }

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

const initialSort: readonly SortRule[] = []

const initialPage: PageState | undefined = { page: 1, pageSize: 5 }

const initialRows: Person[] = []

export default function Server() {
	const [sort, setSort] = useState<readonly SortRule[]>(initialSort)
	const [page, setPage] = useState<PageState | undefined>(initialPage)
	const [rows, setRows] = useState<Person[]>(initialRows)
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const [total, setTotal] = useState<number>()
	const [loading, setLoading] = useState(false)
	useEffect(() => {
		if (!page) return
		let current = true
		setLoading(true)
		void fetchPeople(sort, page).then((answer) => {
			if (current) {
				setRows(answer.rows)
				setTotal(answer.total)
				setLoading(false)
			}
		})
		return () => {
			current = false
		}
	}, [sort, page])
	return (
		<>
			<Table
				rows={rows}
				columns={columns}
				aria-label="People from a server"
				controller={controller}
				page={page}
				onPageChange={setPage}
				sort={sort}
				onSortChange={setSort}
				rowCount={total}
				loading={loading}
				manualSort
				manualPage
			/>
			{view && (
				<div>
					<Button disabled={view.page <= 1} onClick={() => controller.previousPage()}>
						Previous
					</Button>
					<Button disabled={view.page >= view.pageCount} onClick={() => controller.nextPage()}>
						Next
					</Button>
					<span role="status">
						{loading ? 'Loading' : `Page ${view.page} of ${view.pageCount}`}
					</span>
				</div>
			)}
		</>
	)
}
