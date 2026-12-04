'use client'

import { useEffect, useState, useId } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, TableView } from '@ui-sdk-table/core'
import { Toggle, ToggleGroup } from '@ui-sdk/react/toggle'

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

export default function Facets() {
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const id = useId()
	return (
		<>
			{view &&
				LISTS.map((list) => {
					const values = controller.getFacets(list.id).values
					const chosen = view.filter.columns?.[list.id]
					return (
						<div key={list.id}>
							<span id={`${id}-${list.id}`} className="control-label">
								{list.label}
							</span>
							<ToggleGroup
								multiple
								aria-labelledby={`${id}-${list.id}`}
								value={Array.isArray(chosen) ? chosen.map(String) : []}
								onValueChange={(values) => controller.setColumnFilter(list.id, values)}
							>
								{values.map((facet) => (
									<Toggle key={facet.text} value={String(facet.value)}>
										{facet.text} ({facet.count})
									</Toggle>
								))}
							</ToggleGroup>
						</div>
					)
				})}
			<Table rows={shoes} columns={columns} aria-label="Running shoes" controller={controller} />
		</>
	)
}
