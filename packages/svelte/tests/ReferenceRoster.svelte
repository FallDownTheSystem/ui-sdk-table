<script lang="ts">
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { createTableController, type ColumnDef, type TableChangeDetails } from '@ui-sdk-table/svelte'
	import type { CellFormats } from '@ui-sdk-table/core'

	type Person = { id: string; name: string; age: number }
	let rows = $state.raw<Person[]>([{ id: 'b', name: 'Ben', age: 41 }, { id: 'a', name: 'Ada', age: 27 }])
	const columns: ColumnDef<Person>[] = [
		{ id: 'name', header: 'Name', sortable: true },
		{ id: 'age', header: 'Age', aggregate: 'sum' },
	]
	const controller = createTableController()
	let columnLetters = $state(false)
	let stickyHeader = $state(false)
	let editable = $state(false)
	let messages = $state.raw<{ noRows: () => string }>({ noRows: () => 'Nobody here' })
	let cellFormats = $state.raw<CellFormats>({})
	let selected = $state<string[]>([])
	let { onSelectedChange, allowSelection = true }: {
		onSelectedChange?: (ids: string[], details: TableChangeDetails) => void
		allowSelection?: boolean
	} = $props()

	export function replaceRows() { rows = [{ id: 'c', name: 'Cora', age: 33 }] }
	export function selectAda() { selected = ['a'] }
	export function clearRows() { rows = [] }
	export function showLetters() { columnLetters = true }
	export function stickAndEdit() { stickyHeader = true; editable = true }
	export function changeMessage() { messages = { noRows: () => 'No people to display' } }
	export function formatName() { controller.formatCells({ bold: true }, { columns: ['name'] }) }
	export function resetFormat() { cellFormats = {} }
</script>

{#snippet nameCell({ row, selected: active }: { row: Person; selected: boolean })}
	<strong>{row.name}{active ? ' (selected)' : ''}</strong>
{/snippet}
<Table aria-label="Reference roster" {rows} {columns} selection="multiple" bind:selected={() => selected, (next) => { if (allowSelection) selected = next }} {onSelectedChange}
	{controller} {messages} {columnLetters} {stickyHeader} {editable} bind:cellFormats cellAttrs={({kind}) => ({ 'data-example': kind, role: 'button' })}
	snippets={{ 'col-name': nameCell }} />
<output>{selected.join(',')}</output>
<output data-formats>{cellFormats.columns?.name?.bold ? 'bold' : 'normal'}</output>
