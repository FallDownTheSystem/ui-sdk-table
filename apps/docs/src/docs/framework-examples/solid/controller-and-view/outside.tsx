import { Button } from '@ui-sdk/solid/button'
import { createSignal, onSettled } from 'solid-js'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function ControllerAndViewOutside() {
	// The controller is the handle to the table, the view is what the table shows now.
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})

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
				{view()?.dataRowCount ?? 0} of {flights.length} flights
				{view()?.sort[0] && `, sorted by ${view()?.sort[0]?.id}`}
			</p>
			<Table rows={flights} columns={columns} controller={controller} aria-label="Departures" />
		</>
	)
}
