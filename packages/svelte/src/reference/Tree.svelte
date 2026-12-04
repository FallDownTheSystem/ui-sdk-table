<script lang="ts">
	import type { Component, Snippet } from 'svelte'
	import type { ReferenceKind, ReferenceState } from 'ui-sdk-table-core/reference'
	import {
		TableHead, TableBody, TableFoot, TableCol, TableHeaderRow, TablePlainRow, TableSpacer,
		TableColSpacer, TableCellSpacer,
		TableRow, TableCell, TableHeaderCell, TableEditor, TableEditError, TableFillHandle, TableResizer,
	} from '../index.js'
	import type { ViewContent, ViewNode } from './types.js'

	let { content }: { content: ViewContent } = $props()
	const parts = {
		head: TableHead, body: TableBody, foot: TableFoot, col: TableCol,
		'header-row': TableHeaderRow, 'plain-row': TablePlainRow, spacer: TableSpacer,
		'col-spacer': TableColSpacer, 'cell-spacer': TableCellSpacer,
		row: TableRow, cell: TableCell, 'header-cell': TableHeaderCell,
		editor: TableEditor, 'edit-error': TableEditError, 'fill-handle': TableFillHandle, resizer: TableResizer,
	} satisfies Record<Exclude<ReferenceKind, 'button' | 'colgroup'>, unknown>

	type SlotState = ReferenceState & { totalFormats?: unknown }
	type PartNode = Exclude<ViewNode, { kind: 'snippet' }>

	function partContent(node: PartNode, state: SlotState) {
		if (node.kind === 'cell') {
			// Group labels and footers read their format through the nonreactive table API.
			void state.totalFormats
			void state.format
		}
		return node.children?.(state)
	}

	function keyOf(node: ViewContent, i: number) {
		return node && typeof node === 'object' && 'props' in node && node.props.key != null
			? `${node.kind}:${String(node.props.key)}` : i
	}
</script>

{#snippet tree(node: ViewContent)}
	{#if Array.isArray(node)}
		{#each node as child, i (keyOf(child, i))}{@render tree(child)}{/each}
	{:else if typeof node === 'string'}
		{node}
	{:else if node?.kind === 'snippet'}
		{@render node.snippet(node.argument)}
	{:else if node?.kind === 'colgroup'}
		<colgroup>{@render tree(node.children?.({}))}</colgroup>
	{:else if node?.kind === 'button'}
		{@const { onClick, key, ...attrs } = node.props}
		<button {...attrs} onclick={onClick as (event: MouseEvent) => void}>{@render tree(node.children?.({}))}</button>
	{:else if node}
		{@const { key, ...attrs } = node.props}
		{@const Part = parts[node.kind] as Component<{ children?: Snippet<[SlotState]> }> }
		{#if node.children}
			<Part {...attrs}>
				{#snippet children(state)}
					{@render tree(partContent(node, state))}
				{/snippet}
			</Part>
		{:else}
			<Part {...attrs} />
		{/if}
	{/if}
{/snippet}

{@render tree(content)}
