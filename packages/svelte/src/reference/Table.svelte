<script lang="ts" generics="Row">
	import { TableRoot } from '../index.js'
	import Content from './Content.svelte'
	import type { ReferenceProps } from './types.js'

	let {
		snippets, rowAttrs, cellAttrs, sectionAttrs,
		sort = $bindable(), filter = $bindable(), groupBy = $bindable(), page = $bindable(),
		expanded = $bindable(), selected = $bindable(), columnVisibility = $bindable(),
		columnOrder = $bindable(), columnWidths = $bindable(), columnPinning = $bindable(),
		rowPinning = $bindable(), columnAggregates = $bindable(), cellRange = $bindable(),
		cellFormats = $bindable(), cellFormulas = $bindable(), pickedCells = $bindable(),
		onCellFormatsChange, onCellFormulasChange, onPickedCellsChange,
		...options
	}: ReferenceProps<Row> = $props()
</script>

<TableRoot {...options} bind:sort bind:filter bind:groupBy bind:page bind:expanded bind:selected
	bind:columnVisibility bind:columnOrder bind:columnWidths bind:columnPinning bind:rowPinning
	bind:columnAggregates bind:cellRange {cellFormats} {cellFormulas} {pickedCells}
	onCellFormatsChange={(next, details) => {
		onCellFormatsChange?.(next, details)
		if (!details.canceled) cellFormats = next
	}}
	onCellFormulasChange={(next, details) => {
		onCellFormulasChange?.(next, details)
		if (!details.canceled) cellFormulas = next
	}}
	onPickedCellsChange={(next, details) => {
		onPickedCellsChange?.(next, details)
		if (!details.canceled) pickedCells = next
	}}>
	<Content source={{ ...options, snippets, rowAttrs, cellAttrs, sectionAttrs }} />
</TableRoot>
