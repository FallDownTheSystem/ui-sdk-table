import { Toggle, ToggleGroup } from '@ui-sdk/solid/toggle'
import { For, createMemo, createSignal, onSettled } from 'solid-js'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function SortFilterAndSearchFacets() {
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})

	// The facets are read again after each change of the view.
	const lists = createMemo(() =>
		view()
			? LISTS.map((list) => ({
					...list,
					values: controller.getFacets(list.id).values,
					chosen: (view()?.filter.columns?.[list.id] as string[] | undefined) ?? [],
				}))
			: [],
	)

	return (
		<>
			<For each={lists()} keyed={(list) => list.id}>
				{(list) => (
					<div>
						<span class="control-label" id={`facet-${list().id}`}>
							{list().label}
						</span>
						<ToggleGroup
							multiple
							aria-labelledby={`facet-${list().id}`}
							value={list().chosen}
							onValueChange={(values) => controller.setColumnFilter(list().id, values)}
						>
							<For each={list().values} keyed={(facet) => facet.text}>
								{(facet) => (
									<Toggle value={String(facet().value)}>
										{facet().text} ({facet().count})
									</Toggle>
								)}
							</For>
						</ToggleGroup>
					</div>
				)}
			</For>
			<Table rows={shoes} columns={columns} controller={controller} aria-label="Running shoes" />
		</>
	)
}
