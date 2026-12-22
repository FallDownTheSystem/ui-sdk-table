import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { Toggle, ToggleGroup } from '@ui-sdk/angular/toggle'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Shoe = { id: string; model: string; brand: string; color: string }

const shoes: Shoe[] = [
	{ id: 's1', model: 'Trail 2', brand: 'Northway', color: 'Black' },
	{ id: 's2', model: 'Glide', brand: 'Sola', color: 'White' },
	{ id: 's3', model: 'Ridge', brand: 'Northway', color: 'Green' },
	{ id: 's4', model: 'Tempo', brand: 'Sola', color: 'Black' },
	{ id: 's5', model: 'Cloud 9', brand: 'Arc', color: 'White' },
	{ id: 's6', model: 'Summit', brand: 'Northway', color: 'Black' },
]

const columns: ColumnDef<Shoe>[] = [
	{ id: 'model', header: 'Model' },
	{ id: 'brand', header: 'Brand', filter: 'select' },
	{ id: 'color', header: 'Color', filter: 'select' },
]

const LISTS = [
	{ id: 'brand', label: 'Brand' },
	{ id: 'color', label: 'Color' },
]

@Component({
	selector: 'app-sort-filter-and-search-facets',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table, Toggle, ToggleGroup],
	template: `
		@for (list of lists(); track list.id) {
			<div>
				<span class="control-label" [id]="'facet-' + list.id">{{ list.label }}</span>
				<div
					uiToggleGroup
					multiple
					[attr.aria-labelledby]="'facet-' + list.id"
					[value]="list.chosen"
					(valueChange)="controller.setColumnFilter(list.id, $event)"
				>
					@for (facet of list.values; track facet.text) {
						<button uiToggle [value]="facet.text">{{ facet.text }} ({{ facet.count }})</button>
					}
				</div>
			</div>
		}
		<table
			uiReferenceTable
			aria-label="Running shoes"
			[rows]="shoes"
			[columns]="columns"
			[controller]="controller"
		></table>
	`,
})
export default class ShoesTable {
	readonly shoes = shoes
	readonly columns = columns
	readonly controller = createTableController()
	// The facets are read again after each change of the view.
	readonly lists = computed(() => {
		const view = this.view()
		if (!view) return []
		return LISTS.map((list) => ({
			...list,
			values: this.controller.getFacets(list.id).values,
			chosen: (view.filter.columns?.[list.id] as string[] | undefined) ?? [],
		}))
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
