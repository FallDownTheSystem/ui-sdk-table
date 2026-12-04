<script lang="ts">
	import type { ColumnDef, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Input } from '@ui-sdk/svelte/input'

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

	const controller = createTableController()

	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
</script>

{#snippet empty()}No member matches the search.{/snippet}
<Input type="search" aria-label="Search the members" placeholder="Name, team or city"
	value={view?.search ?? ''} onValueChange={(text) => controller.inputSearch(text)}
	onkeydown={(event) => {
		if (event.key === 'Escape') controller.setSearch('')
		if (event.key === 'Enter') controller.flushSearch()
	}} />
<p role="status">{view?.searchPending ? 'Waiting for a pause' : `${view?.dataRowCount ?? 0} members found`}</p>
<Table rows={members} {columns} {controller} searchDebounce={300} aria-label="Members of the team" snippets={{ empty }} />
