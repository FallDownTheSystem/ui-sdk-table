<script lang="ts">
	import type { ColumnDef, SortRule, TableChangeDetails } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'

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

	// The app holds the sort: the table shows what the state specifies.
	let sort = $state.raw<readonly SortRule[]>([{ id: 'goals', desc: true }])
	let said = $state('No change yet.')

	function onSortChange(value: readonly SortRule[], details: TableChangeDetails) {
		// The club column sorts only with another column before it.
		if (value[0]?.id === 'club' && value.length === 1) {
			details.cancel()
			said = 'Refused: sort by goals or by player first, then add the club with Shift.'
			return
		}
		sort = value
		said = `${value.map((rule) => `${rule.id} ${rule.desc ? 'down' : 'up'}`).join(', ') || 'no sort'}, by ${details.reason}`
	}
</script>

<Table
	{sort}
	rows={players}
	{columns}
	aria-label="Goals of the season"
	{onSortChange}
/>
<p role="status">{said}</p>
