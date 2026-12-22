import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import { Input } from '@ui-sdk/angular/input'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Member = { id: string; name: string; team: string; city: string }

const members: Member[] = [
	{ id: 'm1', name: 'Ada Lindqvist', team: 'Design', city: 'Stockholm' },
	{ id: 'm2', name: 'Tomas Reyes', team: 'Platform', city: 'Madrid' },
	{ id: 'm3', name: 'Maya Okafor', team: 'Design', city: 'Lagos' },
	{ id: 'm4', name: 'Leo Brandt', team: 'Support', city: 'Hamburg' },
	{ id: 'm5', name: 'Nina Sato', team: 'Platform', city: 'Osaka' },
	{ id: 'm6', name: 'Omar Haddad', team: 'Support', city: 'Amman' },
]

const columns: ColumnDef<Member>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'team', header: 'Team' },
	{ id: 'city', header: 'City' },
]

@Component({
	selector: 'app-sort-filter-and-search-search',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Input, Table, TableSlot],
	template: `
		<input
			uiInput
			type="search"
			aria-label="Search the members"
			placeholder="Name, team or city"
			[value]="view()?.search ?? ''"
			(valueChange)="controller.inputSearch($event)"
			(keydown.escape)="controller.setSearch('')"
			(keydown.enter)="controller.flushSearch()"
		/>
		<p role="status">
			@if (view()?.searchPending) {
				Waiting for a pause
			} @else {
				{{ view()?.dataRowCount ?? 0 }} members found
			}
		</p>
		<table
			uiReferenceTable
			aria-label="Members of the team"
			[rows]="members"
			[columns]="columns"
			[controller]="controller"
			[searchDebounce]="300"
		>
			<ng-template uiTableSlot="empty">No member matches the search.</ng-template>
		</table>
	`,
})
export default class MembersTable {
	readonly members = members
	readonly columns = columns
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
