import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { type ColumnDef, type SortRule } from '@ui-sdk-table/core'
import type { TableChange } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Player = { id: string; name: string; club: string; goals: number }

const players: Player[] = [
	{ id: 'p1', name: 'Lena Fischer', club: 'Rovers', goals: 14 },
	{ id: 'p2', name: 'Sam Carter', club: 'United', goals: 21 },
	{ id: 'p3', name: 'Noor Haddad', club: 'Rovers', goals: 9 },
	{ id: 'p4', name: 'Ivan Petrov', club: 'Athletic', goals: 17 },
]

const columns: ColumnDef<Player>[] = [
	{ id: 'name', header: 'Player', sortable: true },
	{ id: 'club', header: 'Club', sortable: true },
	{ id: 'goals', header: 'Goals', sortable: true, format: 'integer' },
]

@Component({
	selector: 'app-state-and-events-controlled',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Goals of the season"
			[rows]="players"
			[columns]="columns"
			[(sort)]="sort"
			(beforeSortChange)="check($event)"
		></table>
		<p role="status">{{ said() }}</p>
	`,
})
export default class PlayersTable {
	readonly players = players
	readonly columns = columns
	// The app holds the sort: the table shows what this signal says.
	readonly sort = signal<readonly SortRule[]>([{ id: 'goals', desc: true }])
	readonly said = signal('No change yet.')

	check(change: TableChange<readonly SortRule[]>) {
		const { value, reason } = change
		// The club column sorts only with another column before it.
		if (value[0]?.id === 'club' && value.length === 1) {
			change.cancel()
			this.said.set('Refused: sort by goals or by player first, then add the club with Shift.')
			return
		}
		const rules = value.map((rule) => `${rule.id} ${rule.desc ? 'down' : 'up'}`).join(', ')
		this.said.set(`${rules || 'no sort'}, by ${reason}`)
	}
}
