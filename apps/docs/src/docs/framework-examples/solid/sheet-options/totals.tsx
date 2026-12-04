import { Button } from '@ui-sdk/solid/button'
import { createSignal } from 'solid-js'
import { type AggregateName, type ColumnAggregates, type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'

type Trip = { id: string; city: string; nights: number; cost: number }

const trips: Trip[] = [
	{ id: 't1', city: 'Lisbon', nights: 3, cost: 420 },
	{ id: 't2', city: 'Vienna', nights: 2, cost: 380 },
	{ id: 't3', city: 'Krakow', nights: 4, cost: 310 },
]

const columns: ColumnDef<Trip>[] = [
	{ id: 'city', header: 'City' },
	{ id: 'nights', header: 'Nights', format: 'integer', aggregate: 'sum' },
	{ id: 'cost', header: 'Cost', format: 'integer', aggregate: 'sum' },
]

export default function SheetOptionsTotals() {
	// The app holds the function of each total. A column without an entry keeps its `aggregate`.
	const [aggregates, setAggregates] = createSignal<ColumnAggregates>({})
	const choices: AggregateName[] = ['sum', 'mean', 'max']

	return (
		<Table
			columnAggregates={aggregates()}
			onColumnAggregatesChange={(next) => setAggregates(next)}
			rows={trips}
			columns={columns}
			aria-label="Trips of the year"
			slots={{
				foot: ({ column, text, aggregate, setAggregate }) =>
					aggregate && (
						<>
							{text}
							{choices.map((name) => (
								<Button
									aria-label={`${name} of ${column.header}`}
									aria-pressed={aggregate === name ? 'true' : 'false'}
									onClick={() => setAggregate(name)}
								>
									{name}
								</Button>
							))}
						</>
					),
			}}
		/>
	)
}
