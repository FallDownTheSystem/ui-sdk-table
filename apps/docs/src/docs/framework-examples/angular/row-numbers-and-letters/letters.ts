import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { rowNumberColumn, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type City = { id: string; city: string; country: string; people: number }

const cities: City[] = [
	{ id: 'c1', city: 'Porto', country: 'Portugal', people: 232000 },
	{ id: 'c2', city: 'Ghent', country: 'Belgium', people: 265000 },
	{ id: 'c3', city: 'Tartu', country: 'Estonia', people: 97000 },
]

const columns: ColumnDef<City>[] = [
	// A column of row numbers: it stays first, and no range, copy or export holds it.
	rowNumberColumn<City>(),
	{ id: 'city', header: 'City' },
	{ id: 'country', header: 'Country' },
	{ id: 'people', header: 'People', format: 'integer' },
]

@Component({
	selector: 'app-row-numbers-and-letters-letters',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-row-numbers-and-letters-letters) {
			td[data-selected] {
				background-color: Highlight;
				color: HighlightText;
			}
			[data-slot='table-fill-handle'] {
				display: block;
				position: absolute;
				inset-block-end: 0;
				inset-inline-end: 0;
				width: 8px;
				height: 8px;
				background: Highlight;
				cursor: crosshair;
				touch-action: none;
			}
			td:has([data-slot='table-fill-handle']) {
				position: relative;
			}
		}
	`,
	template: `
		<div class="angular-row-numbers-and-letters-letters">
			<table
				uiReferenceTable
				aria-label="Cities"
				cellSelection
				columnLetters
				[rows]="cities"
				[columns]="columns"
				[controller]="controller"
			></table>
			<p role="status">{{ said() }}</p>
		</div>
	`,
})
export default class CitiesWithLetters {
	readonly cities = cities
	readonly columns = columns
	readonly controller = createTableController()
	readonly said = computed(() => {
		const cells = this.view()?.cellSelection
		return cells ? `${cells.rows} by ${cells.columns} cells` : 'Nothing selected'
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
