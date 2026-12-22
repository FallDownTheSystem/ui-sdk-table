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
