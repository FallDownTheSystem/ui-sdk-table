<script lang="ts">
	import type { Component, Snippet } from 'svelte'
	import type { ReferenceKind, ReferenceState } from 'ui-sdk-table-core/reference'
	import {
		TableHead, TableBody, TableFoot, TableCol, TableHeaderRow, TablePlainRow, TableSpacer,
		TableColSpacer, TableCellSpacer,
		TableRow, TableCell, TableHeaderCell, TableEditor, TableEditError, TableFillHandle, TableResizer,
	} from '../index.js'
	import type { ViewContent, ViewNode } from './types.js'

	let { content, presentation }: { content: ViewContent; presentation: number } = $props()

	type SlotState = ReferenceState & { totalFormats?: unknown }
	type PartNode = Exclude<ViewNode, { kind: 'snippet' }>
	type AnyPart = Component<{ children?: Snippet<[SlotState]>; [attribute: string]: unknown }>

	const elements = {
		head: TableHead, body: TableBody, foot: TableFoot, col: TableCol,
		'header-row': TableHeaderRow, 'plain-row': TablePlainRow, spacer: TableSpacer,
		'col-spacer': TableColSpacer, 'cell-spacer': TableCellSpacer,
		row: TableRow, cell: TableCell, 'header-cell': TableHeaderCell,
		editor: TableEditor, 'edit-error': TableEditError, 'fill-handle': TableFillHandle, resizer: TableResizer,
	} satisfies Record<Exclude<ReferenceKind, 'button' | 'colgroup'>, unknown>
	const parts = elements as unknown as Record<keyof typeof elements, AnyPart>
	// The parts that every row of a scroll brings are named in the markup, so
	// Svelte calls them without a block of a dynamic component around each.
	const RowPart = parts.row
	const CellPart = parts.cell
	const HeaderCellPart = parts['header-cell']
	const SpacerPart = parts.spacer

	function partContent(node: PartNode, state: SlotState) {
		if (node.kind === 'cell') {
			// Group labels and footers read their format through the nonreactive table API.
			void state.totalFormats
			void state.format
		}
		return node.children?.(state)
	}

	// A new plan gives every part a new object of the same attributes. The part
	// reads its props as a whole (its rest goes on the element), so a new object
	// would run the attributes of every part again on each scroll step. A part
	// keeps the object it had while each attribute holds the same value and no
	// option that the parts read changed (`presentation`, from `Content`).
	function keepAttrs() {
		let last: PartNode['props'] | undefined
		let lastPresentation: number | undefined
		return (node: ViewContent, presentation: number) => {
			if (!node || typeof node !== 'object' || !('props' in node)) return undefined
			const { key, ...next } = node.props
			if (last && presentation === lastPresentation && sameAttrs(last, next)) return last
			lastPresentation = presentation
			return (last = next)
		}
	}

	function sameAttrs(a: PartNode['props'], b: PartNode['props']) {
		let count = 0
		for (const name in b) {
			if (!Object.is(a[name], b[name])) return false
			count++
		}
		for (const _ in a) count--
		return count === 0
	}

	function keyOf(node: ViewContent, i: number) {
		return node && typeof node === 'object' && 'props' in node && node.props.key != null
			? `${node.kind}:${String(node.props.key)}` : i
	}
</script>

<!--
A part is a branch of the one `{#if}` of its node, with `children` as a prop:
an `{#if}` for the children and a dynamic component would each add a block,
with its effects and anchors, to every part that a scroll brings. The key of
an item holds its kind, so the branch of a kept item never changes.
-->
{#snippet tree(node: ViewContent)}
	{@const keep = keepAttrs()}
	{@const attrs = keep(node, presentation)}
	{#snippet inner(state: SlotState)}
		{@render tree(partContent(node as PartNode, state))}
	{/snippet}
	{@const children = node && typeof node === 'object' && 'children' in node && node.children ? inner : undefined}
	{#if Array.isArray(node)}
		{#each node as child, i (keyOf(child, i))}{@render tree(child)}{/each}
	{:else if typeof node === 'string'}
		{node}
	{:else if node?.kind === 'snippet'}
		{@render node.snippet(node.argument)}
	{:else if node?.kind === 'row'}
		<RowPart {...attrs} {children} />
	{:else if node?.kind === 'cell'}
		<CellPart {...attrs} {children} />
	{:else if node?.kind === 'header-cell'}
		<HeaderCellPart {...attrs} {children} />
	{:else if node?.kind === 'spacer'}
		<SpacerPart {...attrs} {children} />
	{:else if node?.kind === 'colgroup'}
		<colgroup>{@render tree(node.children?.({}))}</colgroup>
	{:else if node?.kind === 'button'}
		{@const { onClick, key, ...attrs } = node.props}
		<button {...attrs} onclick={onClick as (event: MouseEvent) => void}>{@render tree(node.children?.({}))}</button>
	{:else if node}
		{@const Part = parts[node.kind]}
		<Part {...attrs} {children} />
	{/if}
{/snippet}

{@render tree(content)}
