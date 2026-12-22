import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

type Runner = { id: string; name: string; club: string; time: number }

const runners: Runner[] = [
	{ id: 'r1', name: 'Jack Ellis', club: 'Harriers', time: 34.12 },
	{ id: 'r2', name: 'Ivy Adams', club: 'Striders', time: 33.48 },
	{ id: 'r3', name: 'Cleo Vance', club: 'Harriers', time: 35.02 },
	{ id: 'r4', name: 'Ben Nolan', club: 'Striders', time: 32.57 },
	{ id: 'r5', name: 'Rosa Diaz', club: 'Pacers', time: 33.9 },
]

const columns: ColumnDef<Runner>[] = [
	{ id: 'name', header: 'Runner', sortable: true },
	{ id: 'club', header: 'Club', sortable: true },
	{
		id: 'time',
		header: '10 km',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' min' },
	},
]

@Component({
	selector: 'app-sort-filter-and-search-sort',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-sort-filter-and-search-sort) {
			th[data-sort-index] button::before {
				content: attr(data-sort-index) ' ';
			}

			th[data-sort-index] {
				color: light-dark(#1e3a8a, #a5b4fc);
			}
		}
	`,
	template: `
		<div class="angular-sort-filter-and-search-sort">
			<table
				uiReferenceTable
				aria-label="Results of the 10 km run"
				[rows]="runners"
				[columns]="columns"
			></table>
		</div>
	`,
})
export default class RunnersTable {
	readonly runners = runners
	readonly columns = columns
}
