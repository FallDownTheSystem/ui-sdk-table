# Svelte

Use Svelte snippets to render the table's sorted rows and bind the selected ids to your app.

For exact imports and part signatures, see the [Svelte API reference](./api-svelte.md).

## Sort and select people

Install `@ui-sdk-table/svelte`, `@ui-sdk/svelte` and `@ui-sdk/core` in your Svelte app. Paste this into a `.svelte` component:

```svelte
<script lang="ts">
	import {
		createTableController, TableRoot, TableHead, TableHeaderRow, TableHeaderCell,
		TableBody, TableRow, TableCell,
	} from '@ui-sdk-table/svelte'

	const rows = [{ id: 'bo', name: 'Bo' }, { id: 'ada', name: 'Ada' }]
	const columns = [{ id: 'name', sortable: true }]
	const PeopleBody = TableBody<(typeof rows)[number]>
	const controller = createTableController()
	let selected = $state<string[]>([])
</script>

<TableRoot aria-label="People" {rows} {columns} {controller} selection="multiple" bind:selected>
	<TableHead>
		<TableHeaderRow value="head" index={0}>
			<TableHeaderCell value="head:name" row={0} col={0} header>
				<button type="button" onclick={(event) => controller.toggleSort('name', { event })}>Name</button>
			</TableHeaderCell>
		</TableHeaderRow>
	</TableHead>
	<PeopleBody>
		{#snippet children({ rows: visible, headerRowCount })}
			{#each visible as flat, i (flat.id)}
				{@const node = flat.node}
				{@const index = headerRowCount + i}
				{#if node.kind === 'row'}
					<TableRow value={flat.id} {index}>
						<TableCell value={'name:' + flat.id} row={index} col={0}>{node.row.name}</TableCell>
					</TableRow>
				{/if}
			{/each}
		{/snippet}
	</PeopleBody>
</TableRoot>
<p>Selected: {selected.join(', ') || 'none'}</p>
```

Click **Name** to put Ada first. Move to her cell and press Space: the selected id is `ada`, even though the first row in the source is Bo. `PeopleBody` is `TableBody` specialized to the row type so that `node.row.name` is checked by TypeScript. The body snippet supplies rows in display order after sorting, filtering, grouping and paging; it also updates if you replace `rows`. When grouping is enabled, render a branch for `node.kind === 'group'` too.

## Identity and state

`TableRow.value` is the stable row id. A cell's `value` is a stable key, while `row` and `col` are its current zero-based grid coordinates. Count the header rows first. `TableHeaderCell` renders a `th`. Set `header` for a column header, not for a row header in the body.

For an initial selection without a binding, pass `defaultSelected={['ada']}`. To refuse a request, call `details.cancel()` in `onSelectedChange(ids, details)`; it runs before `bind:selected` updates. A `TableRow` can read its own `selected` state in a `children(state)` snippet. The primitive supplies roles, `aria-*`, `data-*` and keyboard behavior. Give `TableRoot` a name with `aria-label` or `aria-labelledby`.

## Other parts

- Put `TableCol` in a native `colgroup`, with `value` set to the column id. Put `TableResizer` in the corresponding header cell when resizing is enabled.
- Use `TableFoot` with `TablePlainRow` for a footer; `TablePlainRow` also works for an empty message. `TableSpacer` represents a gap in a virtualized body.
- A `TableCell` snippet can render `TableEditor` when `state.editing`, `TableEditError` when `state.error`, and `TableFillHandle` when `state.fillHandle`. The editor and its error use the same `cellKey(rowId, columnId)` from `@ui-sdk-table/core` as their `value`.

## Inspect the optional reference

Start with the parts above for your own table. To study a complete composition, import `Table` from `@ui-sdk-table/svelte/reference`. This example lets the reference build the headers, rows and footer, but supplies its own markup for the name column:

```svelte
<script lang="ts">
	import { Table } from '@ui-sdk-table/svelte/reference'

	type Person = { id: string; name: string }
	const rows: Person[] = [{ id: 'ada', name: 'Ada' }, { id: 'bo', name: 'Bo' }]
	const columns = [{ id: 'name', header: 'Name', sortable: true }]
	let selected = $state<string[]>([])
</script>

{#snippet person({ row, selected }: { row: Person; selected: boolean })}
	<strong>{row.name}</strong>{selected ? ' (selected)' : ''}
{/snippet}

<Table aria-label="People" {rows} {columns} selection="multiple" bind:selected
	snippets={{ 'col-name': person }} />
```

The `snippets` map accepts `cell`, `header`, `editor`, `group`, `group-total`, `row-header`, `letter`, `detail`, `foot`, `empty` and `loading`. A column-specific snippet, such as `col-name`, wins over the general `cell` snippet. Use `TableSnippets<Person>` from the same entry to type a map. Pass `rowAttrs`, `cellAttrs` or `sectionAttrs` for attributes on the generated parts. The reference uses the same defaults, change callbacks and state bindings as the parts.
