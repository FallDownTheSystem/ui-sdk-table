'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import { rowNumberColumn, type ColumnDef, type TableView } from '@ui-sdk-table/core'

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

export default function Letters() {
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const cells = view?.cellSelection
	return (
		<>
			<Table
				rows={cities}
				columns={columns}
				aria-label="Cities"
				controller={controller}
				cellSelection
				columnLetters
			/>
			<p role="status">{cells ? `${cells.rows} by ${cells.columns} cells` : 'Nothing selected'}</p>
		</>
	)
}
