import { Input } from '@ui-sdk/solid/input'
import { createSignal, onSettled } from 'solid-js'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function SortFilterAndSearchSearch() {
	const controller = createTableController()

	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})

	return (
		<>
			<Input
				type="search"
				aria-label="Search the members"
				placeholder="Name, team or city"
				value={view()?.search ?? ''}
				onValueChange={(value) => controller.inputSearch(value)}
				onKeyDown={(event) => {
					if (event.key === 'Escape') controller.setSearch('')
					if (event.key === 'Enter') controller.flushSearch()
				}}
			/>
			<p role="status">
				{view()?.searchPending
					? 'Waiting for a pause'
					: `${view()?.dataRowCount ?? 0} members found`}
			</p>
			<Table
				rows={members}
				columns={columns}
				controller={controller}
				searchDebounce={300}
				aria-label="Members of the team"
				slots={{ empty: () => 'No member matches the search.' }}
			/>
		</>
	)
}
