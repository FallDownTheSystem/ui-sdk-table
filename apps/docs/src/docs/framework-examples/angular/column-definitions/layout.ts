import {
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef, type ColumnPinning, type ColumnVisibility } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type City = { id: string; name: string; country: string; people: number; area: number }

const cities: City[] = [
	{ id: 'c1', name: 'Lisbon', country: 'Portugal', people: 545000, area: 100 },
	{ id: 'c2', name: 'Vienna', country: 'Austria', people: 1982000, area: 415 },
	{ id: 'c3', name: 'Oslo', country: 'Norway', people: 709000, area: 454 },
]

const columns: ColumnDef<City>[] = [
	// A city has no name to hide: the column stays.
	{ id: 'name', header: 'City', width: 140, hideable: false },
	{ id: 'country', header: 'Country', width: 140 },
	{ id: 'people', header: 'People', width: 130, format: 'integer' },
	{ id: 'area', header: 'Area, km²', width: 130, format: 'integer' },
]

@Component({
	selector: 'app-column-definitions-layout',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-column-definitions-layout) {
			table {
				table-layout: fixed;
				border-spacing: 0;
				width: max-content;
			}
			col {
				width: var(--table-column-width);
			}
			th {
				position: relative;
			}
			[data-slot='table-resizer'] {
				position: absolute;
				inset-block: 0;
				inset-inline-end: 0;
				width: 7px;
				cursor: col-resize;
				touch-action: none;
				border-inline-end: 1px solid GrayText;
			}
			[data-pinned='start'] {
				position: sticky;
				inset-inline-start: var(--table-pin-offset);
				background: Canvas;
			}
		}
	`,
	template: `
		<div class="angular-column-definitions-layout">
			<div>
				<button uiButton (click)="controller.toggleColumnVisibility('country')">
					{{ visibility()['country'] === false ? 'Show' : 'Hide' }} the country
				</button>
				<button uiButton (click)="controller.pinColumn('name', pinned() ? null : 'start')">
					{{ pinned() ? 'Free' : 'Pin' }} the city
				</button>
				<button uiButton (click)="controller.resetColumnWidths()">Reset the widths</button>
			</div>
			<table
				uiReferenceTable
				aria-label="Cities"
				resizable
				reorderable
				[rows]="cities"
				[columns]="columns"
				[controller]="controller"
				[(columnVisibility)]="visibility"
				[(columnPinning)]="pinning"
			></table>
		</div>
	`,
})
export default class CitiesTable {
	readonly cities = cities
	readonly columns = columns
	readonly controller = createTableController()
	readonly visibility = signal<ColumnVisibility>({})
	readonly pinning = signal<ColumnPinning>({})
	readonly pinned = computed(() => this.pinning().start?.includes('name') ?? false)
}
