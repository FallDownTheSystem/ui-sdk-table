import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

type Planet = { id: string; name: string; moons: number; day: number; year: number }

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons', format: 'integer' },
	{ id: 'day', header: 'Day, hours', format: 'decimal' },
	{ id: 'year', header: 'Year, days', format: 'integer' },
]

const planets: Planet[] = [
	{ id: 'p1', name: 'Mercury', moons: 0, day: 4222.6, year: 88 },
	{ id: 'p2', name: 'Venus', moons: 0, day: 2802, year: 225 },
	{ id: 'p3', name: 'Earth', moons: 1, day: 24, year: 365 },
	{ id: 'p4', name: 'Mars', moons: 2, day: 24.7, year: 687 },
]

@Component({
	selector: 'app-column-reorder-order',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-column-reorder-order) {
			th[data-slot='table-cell'] {
				cursor: grab;
				user-select: none;
			}
			th[data-moving] {
				outline: 2px dashed Highlight;
				outline-offset: -2px;
			}
			th[data-grabbed] {
				cursor: grabbing;
				background: color-mix(in oklab, Highlight 15%, Canvas);
			}
		}
	`,
	template: `
		<div class="angular-column-reorder-order">
			<table
				uiReferenceTable
				aria-label="Planets"
				reorderable
				[rows]="planets"
				[columns]="columns"
				[(columnOrder)]="order"
			></table>
			<p data-testid="order">Order: {{ order().join(', ') || 'as defined' }}</p>
		</div>
	`,
})
export default class PlanetsTable {
	readonly planets = planets
	readonly columns = columns
	// Empty until a person moves a column: then it holds every id in its place.
	readonly order = signal<readonly string[]>([])
}
