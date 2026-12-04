import { Button } from '@ui-sdk/solid/button'
import { createEffect, createSignal, onSettled } from 'solid-js'
import { type ColumnDef, type PageState, type SortRule, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function PagesAndServerModeServer() {
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	const [sort, setSort] = createSignal<readonly SortRule[]>([])
	const [page, setPage] = createSignal<PageState | undefined>({ page: 1, pageSize: 5 })
	const [rows, setRows] = createSignal<Person[]>([])
	const [total, setTotal] = createSignal<number>()
	const [loading, setLoading] = createSignal(false)
	createEffect(
		() => ({ sort: sort(), page: page() }),
		({ sort, page }) => {
			if (!page) return
			let current = true
			setLoading(true)
			void fetchPeople(sort, page).then((answer) => {
				if (!current) return
				setRows(answer.rows)
				setTotal(answer.total)
				setLoading(false)
			})
			return () => {
				current = false
			}
		},
	)

	return (
		<>
			<Table
				sort={sort()}
				onSortChange={(next) => setSort(next)}
				page={page()}
				onPageChange={(next) => setPage(next)}
				rows={rows()}
				columns={columns}
				controller={controller}
				rowCount={total()}
				loading={loading()}
				manualSort
				manualPage
				aria-label="People from a server"
			/>
			<div>
				<Button disabled={(view()?.page ?? 1) <= 1} onClick={() => controller.previousPage()}>
					Previous
				</Button>
				<Button
					disabled={(view()?.page ?? 1) >= (view()?.pageCount ?? 1)}
					onClick={() => controller.nextPage()}
				>
					Next
				</Button>
				<span role="status">
					{loading() ? 'Loading' : `Page ${view()?.page} of ${view()?.pageCount}`}
				</span>
			</div>
		</>
	)
}
