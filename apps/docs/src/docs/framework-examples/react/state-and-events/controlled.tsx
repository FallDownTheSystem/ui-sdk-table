'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, SortRule } from '@ui-sdk-table/core'

type Player = { id: string; name: string; club: string; goals: number }

const players: Player[] = [
	{ id: 'p1', name: 'Lena Fischer', club: 'Rovers', goals: 14 },
	{ id: 'p2', name: 'Sam Carter', club: 'United', goals: 21 },
	{ id: 'p3', name: 'Noor Haddad', club: 'Rovers', goals: 9 },
	{ id: 'p4', name: 'Ivan Petrov', club: 'Athletic', goals: 17 },
]

const columns: ColumnDef<Player>[] = [
	{ id: 'name', header: 'Player', sortable: true },
	{ id: 'club', header: 'Club', sortable: true },
	{ id: 'goals', header: 'Goals', sortable: true, format: 'integer' },
]

const initialSort: readonly SortRule[] = [{ id: 'goals', desc: true }]

export default function Controlled() {
	const [sort, setSort] = useState<readonly SortRule[]>(initialSort)
	const [said, setSaid] = useState('No change yet.')
	return (
		<>
			<Table
				rows={players}
				columns={columns}
				aria-label="Goals of the season"
				sort={sort}
				onSortChange={(value, details) => {
					if (value[0]?.id === 'club' && value.length === 1) {
						details.cancel()
						setSaid('Refused: sort by goals or by player first, then add the club with Shift.')
						return
					}
					setSort(value)
					setSaid(
						`${value.map((rule) => `${rule.id} ${rule.desc ? 'down' : 'up'}`).join(', ') || 'no sort'}, by ${details.reason}`,
					)
				}}
			/>
			<p role="status">{said}</p>
		</>
	)
}
