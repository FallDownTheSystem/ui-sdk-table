'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnAggregates, ColumnDef, AggregateName } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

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

const initialAggregates: ColumnAggregates = {}

const choices: AggregateName[] = ['sum', 'mean', 'max']

export default function Totals() {
	const [aggregates, setAggregates] = useState<ColumnAggregates>(initialAggregates)

	return (
		<Table
			rows={trips}
			columns={columns}
			aria-label="Trips of the year"
			columnAggregates={aggregates}
			onColumnAggregatesChange={setAggregates}
			slots={{
				foot: ({ column, text, aggregate, setAggregate }) =>
					aggregate && (
						<>
							{text}{' '}
							{choices.map((name) => (
								<Button
									key={name}
									aria-label={`${name} of ${column.header}`}
									aria-pressed={aggregate === name}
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
