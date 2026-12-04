'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, TableView } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Flight = { id: string; flight: string; to: string; gate: string; delay: number }

const flights: Flight[] = [
	{ id: 'f1', flight: 'SK 411', to: 'Oslo', gate: 'A4', delay: 0 },
	{ id: 'f2', flight: 'LH 870', to: 'Frankfurt', gate: 'B12', delay: 25 },
	{ id: 'f3', flight: 'AY 132', to: 'Helsinki', gate: 'A9', delay: 5 },
	{ id: 'f4', flight: 'BA 795', to: 'London', gate: 'C2', delay: 40 },
	{ id: 'f5', flight: 'KL 1170', to: 'Amsterdam', gate: 'B3', delay: 0 },
]

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight', sortable: true },
	{ id: 'to', header: 'To', sortable: true },
	{ id: 'gate', header: 'Gate' },
	{ id: 'delay', header: 'Delay, min', sortable: true, format: 'integer' },
]

export default function Outside() {
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	return (
		<>
			<div>
				<Button onClick={() => controller.sortBy('delay', 'desc')}>Most delayed first</Button>
				<Button onClick={() => controller.setColumnFilter('delay', { min: 1 })}>
					Only delayed
				</Button>
				<Button onClick={() => controller.clearFilters()}>Every flight</Button>
			</div>
			<p role="status">
				{view?.dataRowCount ?? 0} of {flights.length} flights
				{view?.sort[0] && `, sorted by ${view.sort[0].id}`}
			</p>
			<Table rows={flights} columns={columns} aria-label="Departures" controller={controller} />
		</>
	)
}
