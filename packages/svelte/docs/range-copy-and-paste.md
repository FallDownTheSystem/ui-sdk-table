# Range, copy and paste

Let a person select a block of cells, copy it, paste into it and read its sum.

Use it with `cellSelection` for any table whose cells a person compares or moves to a spreadsheet, and with `editable` too for a table that takes a paste.

```svelte title="range.svelte"
<script lang="ts">
	import { applyEdits, type CellEdit, type ColumnDef, type RangeSummary } from 'ui-sdk-table-core'
	import { createTableController } from 'ui-sdk-table-svelte'
	import { Table } from 'ui-sdk-table-svelte/reference'
	import { onMount } from 'svelte'

	type Week = { id: string; name: string; mon: number; tue: number; wed: number }

	const columns: ColumnDef<Week>[] = [
		{ id: 'name', header: 'Name', editable: false },
		{ id: 'mon', header: 'Mon', format: 'decimal' },
		{ id: 'tue', header: 'Tue', format: 'decimal' },
		{ id: 'wed', header: 'Wed', format: 'decimal' },
	]

	let rows = $state.raw<Week[]>([
		{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
		{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
		{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
	])

	const controller = createTableController()
	// Counts once the selection rests, so a long drag counts one time.
	let summary = $state.raw<RangeSummary | null>(null)
	onMount(() => {
		let timer: ReturnType<typeof setTimeout>
		const count = () => {
			summary = controller.getSelectionSummary()
		}
		const read = () => {
			clearTimeout(timer)
			const cells = controller.getView()?.cellSelection
			if (cells && cells.rows * cells.columns > 1) timer = setTimeout(count, 100)
			else count()
		}
		read()
		const stop = controller.subscribe(read)
		return () => {
			clearTimeout(timer)
			stop()
		}
	})
</script>

<Table
	{rows}
	{columns}
	{controller}
	cellSelection
	editable
	aria-label="Hours of the week"
	onCellEdit={(edits: readonly CellEdit<Week>[]) => (rows = applyEdits(rows, edits))}
/>
<p data-testid="summary">
	{#if summary && summary.numbers > 1}
		{summary.numbers} cells, sum {summary.texts.sum}, average {summary.texts.mean}
	{:else}Select two cells or more.{/if}
</p>
```

Press 7.50 under Mon and press Shift with the right arrow twice: three cells are selected, and the line under the table gives their sum and average. Copy with Control or Command with C, press a cell of Cleo, and paste.

## Select a range

- A drag over cells, or Shift with an arrow, selects a range.
- The cells of a range have `data-selected` and `data-range-edge` (`top`, `right`, `bottom`, `left`), so a line around a range is one rule for each side.
- The state is `cellRange`. The view gives `cellSelection` (`{ from, to, rows, columns }`), by id, data rows only.
- `controller.selectCells(from, to?)` selects from code; `selectAllCells`, `selectCellRows` and `selectCellColumns` select whole rows or columns, and move the active cell into the range.
- Escape drops the range.
- A group row holds no values: its cells are never marked as part of a range.

## Copy, cut and paste

- Control or Command with C copies the range as text, with tabs between cells and line breaks between rows. A group row gives an empty line. `controller.copyCells()` does the same.
- A copy holds the plain value of a cell, as the editor shows it, so a paste into the same columns gives the same values.
- Control or Command with V pastes. A block repeats over a range that it fits a whole number of times: copy two cells, select six, paste, and there are three copies.
- A paste is all or nothing. Each value passes the `parse` and the schema of its column; one refusal stops the paste before any cell changes.
- A paste is one report to the cell edit listener with the reason `paste`, and one step of the history.
- Control or Command with X cuts: the text of a copy, then a clear (reason `cut`). A cut and a paste in another place move the block.
- A cell that cannot be edited keeps its value.

## A summary of the selected cells

`getSelectionSummary()` returns `{ cells, count, numbers, sum, mean, min, max, texts }` or `null`.

- `cells` is how many cells of data rows are selected, `count` how many hold a value, `numbers` how many hold a number. The rest is of the numbers.
- Request the summary after the selection rests rather than on every step of a drag. Refresh it after an edit inside the selection.
- `texts` are in the format of the column when the selection is inside one column of numbers. Else they are plain numbers of the locale, where the average has two decimals more than the values have (`35,391.67` for whole amounts) and six at most.
- Show it in a plain element and not in a live region.
- The table keeps the answer for the same selection and rows.

## Attributes

- `data-cell-selection` on the table, `data-active` on the active cell.
- `data-selected` and `data-range-edge` on the cells of a range.

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=sheet).

## Names

- **Exports:** `summarize`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, bindings and snippets, see the [Svelte API reference](./api-svelte.md).
