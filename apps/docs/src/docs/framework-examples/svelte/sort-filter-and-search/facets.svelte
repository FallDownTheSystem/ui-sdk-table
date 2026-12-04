<script lang="ts">
	import type { ColumnDef, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Toggle, ToggleGroup } from '@ui-sdk/svelte/toggle'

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

	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})

	// The facets are read again after each change of the view.
	let lists = $derived.by(() =>
		view
			? LISTS.map((list) => ({
					...list,
					values: controller.getFacets(list.id).values,
					chosen: (view?.filter.columns?.[list.id] as string[] | undefined) ?? [],
				}))
			: [],
	)
</script>

{#each lists as list (list.id)}
	<div>
		<span id={`facet-${list.id}`} class="control-label">{list.label}</span>
		<ToggleGroup multiple aria-labelledby={`facet-${list.id}`} value={list.chosen} onValueChange={(values) => controller.setColumnFilter(list.id, values)}>
			{#each list.values as facet (facet.text)}
				<Toggle value={String(facet.value)}>{facet.text} ({facet.count})</Toggle>
			{/each}
		</ToggleGroup>
	</div>
{/each}
<Table rows={shoes} {columns} {controller} aria-label="Running shoes" />
