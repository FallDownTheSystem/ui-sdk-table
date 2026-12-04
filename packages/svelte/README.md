# @ui-sdk-table/svelte

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/svelte)](https://www.npmjs.com/package/@ui-sdk-table/svelte) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/svelte) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

Headless Svelte 5 parts for `@ui-sdk-table/core`. Install `@ui-sdk-table/svelte`, `@ui-sdk/svelte` and `@ui-sdk/core` in a Svelte app. No provider or stylesheet is required.

Click **Name** to sort. Move to a person's cell and press Space to select that person. `TableBody` supplies the rows in display order; `bind:selected` gives the app their stable ids, not their positions.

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

Use these parts as the default for your app. To inspect a complete composition, import `Table` from `@ui-sdk-table/svelte/reference`. It renders the headers, body, editors and footer and accepts a `snippets` map for your own content. See the [Svelte guide](./docs/svelte.md) for both approaches.
