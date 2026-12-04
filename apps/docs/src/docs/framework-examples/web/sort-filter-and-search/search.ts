import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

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

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Member>
	table.setAttribute('aria-label', 'Members of the team')
	table.rows = members
	table.columns = columns
	table.searchDebounce = 300
	table.renderers = { empty: () => 'No member matches the search.' }
	const field = document.createElement('input')
	field.type = 'search'
	field.setAttribute('aria-label', 'Search the members')
	field.placeholder = 'Name, team or city'
	field.addEventListener('input', (event) => table.api?.inputSearch(field.value, event))
	field.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') table.api?.setSearch('')
		if (event.key === 'Enter') table.api?.flushSearch()
	})
	host.append(field)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		if (field.value !== view.search) field.value = view.search
		status.textContent = view.searchPending
			? 'Waiting for a pause'
			: `${view.dataRowCount} members found`
	}
	update()
	return api.subscribe(update)
}
