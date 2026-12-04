import { type ColumnDef, type PageState, type SortRule } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Person = { id: string; name: string; score: number }

// A server in this file: 40 people, sorted and cut into pages after a short wait.
const PEOPLE: Person[] = Array.from({ length: 40 }, (_, index) => ({
	id: `p${index + 1}`,
	name: `Person ${index + 1}`,
	score: (index * 37) % 100,
}))

function requestPeople(
	sort: readonly SortRule[],
	page: PageState,
	receive: (rows: Person[], total: number) => void,
) {
	const [rule] = sort
	const sorted = rule
		? PEOPLE.toSorted((a, b) => {
				const order = rule.id === 'score' ? a.score - b.score : a.name.localeCompare(b.name)
				return rule.desc ? -order : order
			})
		: PEOPLE
	const start = (page.page - 1) * page.pageSize
	const timer = setTimeout(
		() => receive(sorted.slice(start, start + page.pageSize), PEOPLE.length),
		200,
	)
	return () => clearTimeout(timer)
}

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'score', header: 'Score', sortable: true, format: 'integer' },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Person>
	table.setAttribute('aria-label', 'People from a server')
	table.rows = []
	table.columns = columns
	table.manualSort = true
	table.manualPage = true
	table.sort = []
	table.page = { page: 1, pageSize: 5 }
	let cancel: (() => void) | undefined
	function load() {
		cancel?.()
		table.loading = true
		cancel = requestPeople(
			table.sort ?? [],
			table.page ?? { page: 1, pageSize: 5 },
			(rows, total) => {
				table.rows = rows
				table.rowCount = total
				table.loading = false
			},
		)
	}
	table.addEventListener('sortchange', ({ detail }) => {
		table.sort = detail.value
		load()
	})
	table.addEventListener('pagechange', ({ detail }) => {
		table.page = detail.value
		load()
	})

	host.append(table)
	const previous = button('Previous', () => table.api?.previousPage())
	const next = button('Next', () => table.api?.nextPage())
	host.append(previous, next)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		previous.disabled = view.page <= 1
		next.disabled = view.lastPageKnown && view.page >= view.pageCount
		status.textContent = view.loading ? 'Loading' : `Page ${view.page} of ${view.pageCount}`
	}
	update()
	const stop = api.subscribe(update)
	load()
	return () => {
		cancel?.()
		stop()
	}
}
