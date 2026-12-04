<script lang="ts">
	import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
	import { applyEdits, type ColumnDef, type CellEdit, cellValue, cellKey } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

	type Shift = { id: string; person: string; day: string; hours: number; note: string }

	const columns: ColumnDef<Shift>[] = [
		{ id: 'person', header: 'Person', editable: false },
		{ id: 'day', header: 'Day' },
		{ id: 'hours', header: 'Hours', format: 'decimal', numberKeyboard: true },
		{ id: 'note', header: 'Note' },
	]

	// The rows are yours. The draft holds the edits until Save.
	let rows = $state.raw<Shift[]>([
		{ id: 's1', person: 'Kofi', day: 'Monday', hours: 8, note: '' },
		{ id: 's2', person: 'Ines', day: 'Tuesday', hours: 6.5, note: 'Late start' },
		{ id: 's3', person: 'Tomas', day: 'Friday', hours: 4, note: '' },
	])
	let edits = $state.raw<CellEdit<Shift>[]>([])
	let editing = $state(false)
	let last = $state('Nothing saved yet.')
	let shown = $derived(applyEdits(rows, edits))
	function onCellEdit(changes: readonly CellEdit<Shift>[]) {
		const next = new Map(edits.map((edit) => [cellKey(edit.rowId, edit.columnId), edit]))
		for (const edit of changes) {
			const row = rows.find((row) => row.id === edit.rowId)
			if (!row) continue
			const key = cellKey(edit.rowId, edit.columnId)
			if (Object.is(cellValue(row, edit.column), edit.value)) next.delete(key)
			else next.set(key, edit)
		}
		edits = [...next.values()]
	}
	function save() {
		rows = shown
		last = `Saved ${edits.length} ${edits.length === 1 ? 'cell' : 'cells'}.`
		cancel()
	}
	function cancel() {
		edits = []
		editing = false
	}
	let cellAttrs = $derived.by(() => {
		const changed = new Set(edits.map((edit) => cellKey(edit.rowId, edit.columnId)))
		return (context: CellAttrsContext<Shift>) =>
			context.kind === 'cell' && changed.has(cellKey(context.node.id, context.column.id))
				? { 'data-changed': '' }
				: undefined
	})
</script>

<div class="entry">
	{#if editing}
		<Button onclick={save}>Save</Button>
		<Button onclick={cancel}>Cancel</Button>
		<span>{edits.length} changed</span>
	{:else}
		<Button onclick={() => editing = true}>Edit</Button>
	{/if}
	<Table rows={shown} {columns} entry={editing} {cellAttrs} aria-label="Shifts" {onCellEdit} />
	<p role="status">{last}</p>
</div>

<style>
	/* In the entry mode, the cells that take input show it. */
	.entry :global([data-entry] td[data-editable]) {
		box-shadow: inset 0 -1px 0 light-dark(#94a3b8, #64748b);
		cursor: text;
	}

	.entry :global(td[data-changed]) {
		background: light-dark(#fef9c3, #453817);
	}
</style>
