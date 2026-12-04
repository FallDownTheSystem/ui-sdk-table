<script lang="ts">
	import type { CellSlotProps } from '@ui-sdk-table/core/reference'
	import type { ColumnDef, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Checkbox, CheckboxIndicator } from '@ui-sdk/svelte/checkbox'

	type Mail = { id: string; from: string; subject: string; locked: boolean }

	const mails: Mail[] = [
		{ id: 'm1', from: 'Ada', subject: 'The plan for May', locked: false },
		{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', locked: true },
		{ id: 'm3', from: 'Maya', subject: 'Photos of the trip', locked: false },
		{ id: 'm4', from: 'Leo', subject: 'Lunch on Friday?', locked: false },
	]

	const columns: ColumnDef<Mail>[] = [
		// A lead column stays first, and holds the checkbox of its row.
		{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
		{ id: 'from', header: 'From' },
		{ id: 'subject', header: 'Subject' },
	]

	// A locked mail cannot be picked.
	const canSelect = (mail: Mail) => !mail.locked
	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
	let selected = $state.raw<string[]>([])

	let all = $derived.by<boolean | 'indeterminate'>(() => {
		const open = view?.selectable.length ?? 0
		if (selected.length === 0) return false
		return selected.length === open ? true : 'indeterminate'
	})
</script>

{#snippet mark(mixed = false)}
	<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
		<path d={mixed ? 'M4 8h8' : 'M3.5 8.5 6.5 11.5 12.5 4.5'} />
	</svg>
{/snippet}
{#snippet header()}
	<Checkbox checked={all} aria-label="Pick every mail" onCheckedChange={(on) => on === true ? controller.selectAll() : controller.clearSelection()}>
		<CheckboxIndicator>{@render mark(all === 'indeterminate')}</CheckboxIndicator>
	</Checkbox>
{/snippet}
{#snippet cell({ row, selected, toggleSelected }: CellSlotProps<Mail>)}
	{#if canSelect(row)}
		<Checkbox checked={selected} aria-label={`Pick the mail from ${row.from}`} onCheckedChange={() => toggleSelected()}>
			<CheckboxIndicator>{@render mark()}</CheckboxIndicator>
		</Checkbox>
	{/if}
{/snippet}
<p role="status">{selected.length} picked</p>
<Table
	bind:selected
	rows={mails}
	{columns}
	{controller}
	{canSelect}
	selection="multiple"
	aria-label="Inbox"
	snippets={{ 'col-pick': cell, 'header-pick': header }}
/>
