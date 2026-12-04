<script lang="ts">
	import type { CellSlotProps } from '@ui-sdk-table/core/reference'
	import type { ColumnDef } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'

	type Entry = { id: string; name: string; size?: number; children?: Entry[] }

	const files: Entry[] = [
		{
			id: 'src',
			name: 'src',
			children: [
				{ id: 'src/main.ts', name: 'main.ts', size: 1.2 },
				{ id: 'src/app.vue', name: 'app.vue', size: 4.8 },
			],
		},
		{
			id: 'docs',
			name: 'docs',
			children: [{ id: 'docs/guide.md', name: 'guide.md', size: 9.5 }],
		},
		{ id: 'package.json', name: 'package.json', size: 0.9 },
	]

	const getChildren = (entry: Entry) => entry.children

	const columns: ColumnDef<Entry>[] = [
		{ id: 'name', header: 'Name', sortable: true },
		{
			id: 'size',
			header: 'Size',
			sortable: true,
			format: 'decimal',
			formatOptions: { suffix: ' kB' },
		},
	]
</script>

{#snippet cell({ text, expandable, expanded, toggleExpanded }: CellSlotProps<Entry>)}
	{#if expandable}
		<button type="button" aria-expanded={expanded} aria-label={`Folder ${text}`} onclick={toggleExpanded}>{expanded ? '▾' : '▸'}</button>
	{/if}
	{text}
{/snippet}
<Table
	rows={files}
	{columns}
	{getChildren}
	defaultExpanded={['src']}
	aria-label="Files of a project"
	snippets={{ 'col-name': cell }}
/>
