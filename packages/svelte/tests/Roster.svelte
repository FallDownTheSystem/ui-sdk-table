<script lang="ts">
	import {
		createTableController, TableRoot, TableHead, TableBody, TableCol, TableHeaderRow,
		TableHeaderCell, TableRow, TableCell, TableResizer, type ColumnDef, type TableChangeDetails,
	} from '@ui-sdk-table/svelte'

	type Person = { code: string; name: string }
	const PeopleBody = TableBody<Person>
	const controller = createTableController()
	const columns: ColumnDef<Person>[] = [
		{ id: 'name', header: 'Name', sortable: true, value: (person) => person.name },
	]
	let rows = $state.raw<Person[]>([{ code: 'a', name: 'Alice' }, { code: 'b', name: 'Ben' }])
	let selected = $state<string[]>([])
	let stickyHeader = $state(false)
	let editable = $state(false)
	let { onSelectedChange }: {
		onSelectedChange?: (ids: string[], details: TableChangeDetails) => void
	} = $props()

	export function replaceRows() {
		rows = [{ code: 'c', name: 'Cora' }, { code: 'd', name: 'Drew' }]
	}

	export function selectBen() {
		selected = ['b']
	}

	export function stickAndEdit() {
		stickyHeader = true
		editable = true
	}
</script>

<TableRoot aria-label="Roster" {controller} {rows} {columns} getRowId={(person) => person.code}
	selection="multiple" bind:selected {onSelectedChange} resizable {stickyHeader} {editable}>
	<colgroup><TableCol value="name" /></colgroup>
	<TableHead>
		<TableHeaderRow value="head" index={0}>
			<TableHeaderCell value="head-name" row={0} col={0} header>
				<button type="button" onclick={(event) => controller.toggleSort('name', { event })}>Name</button>
				<TableResizer value="name" />
			</TableHeaderCell>
		</TableHeaderRow>
	</TableHead>
	<PeopleBody>
		{#snippet children(body)}
			{#each body.rows as flat, i (flat.id)}
				{@const node = flat.node}
				{@const index = body.headerRowCount + i}
				{#if node.kind === 'row'}
					<TableRow value={flat.id} {index}>
						{#snippet children(state)}
							<TableCell value={'name:' + flat.id} row={index} col={0}>
								{node.row.name}{state.selected ? ' (selected)' : ''}
							</TableCell>
						{/snippet}
					</TableRow>
				{/if}
			{/each}
		{/snippet}
	</PeopleBody>
</TableRoot>
<output>{selected.join(',')}</output>
