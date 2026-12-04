'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, TableView } from '@ui-sdk-table/core'
import { Input } from '@ui-sdk/react/input'

type Member = { id: string; name: string; team: string; city: string }

const members: Member[] = [
	{ id: 'm1', name: 'Ada Lindqvist', team: 'Design', city: 'Stockholm' },
	{ id: 'm2', name: 'Tomas Reyes', team: 'Platform', city: 'Madrid' },
	{ id: 'm3', name: 'Maya Okafor', team: 'Design', city: 'Lagos' },
	{ id: 'm4', name: 'Leo Brandt', team: 'Support', city: 'Hamburg' },
	{ id: 'm5', name: 'Nina Sato', team: 'Platform', city: 'Osaka' },
	{ id: 'm6', name: 'Omar Haddad', team: 'Support', city: 'Amman' },
]

const columns: ColumnDef<Member>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'team', header: 'Team' },
	{ id: 'city', header: 'City' },
]

export default function Search() {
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
			<Input
				type="search"
				aria-label="Search the members"
				placeholder="Name, team or city"
				value={view?.search ?? ''}
				onValueChange={(text) => controller.inputSearch(text)}
				onKeyDown={(event) => {
					if (event.key === 'Escape') controller.setSearch('')
					if (event.key === 'Enter') controller.flushSearch()
				}}
			/>
			<p role="status">
				{view?.searchPending ? 'Waiting for a pause' : `${view?.dataRowCount ?? 0} members found`}
			</p>
			<Table
				rows={members}
				columns={columns}
				aria-label="Members of the team"
				controller={controller}
				searchDebounce={300}
				slots={{ empty: () => 'No member matches the search.' }}
			/>
		</>
	)
}
