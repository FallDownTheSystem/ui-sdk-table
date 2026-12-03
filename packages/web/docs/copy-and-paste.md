# Copy and paste

Let a person copy cells as text, paste a block from a spreadsheet, and cut cells to move them.

A copy and a paste are how numbers travel between a table and a spreadsheet: a week of shipments into Excel for a chart, a column of new prices from a supplier, a guest list into empty rows. Control or Command with C works on any table with an active cell; give the table `editable` too for a paste, and `cellSelection` so a person copies a block.

```ts title="shipments.ts"
import { type ColumnDef, applyEdits } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

const rows: Region[] = [
	{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
	{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
	{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
	{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
	{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
]

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Region>
	table.setAttribute('aria-label', 'Shipments by week')
	table.rows = rows
	table.columns = columns
	table.cellSelection = true
	table.editable = true

	const label = document.createElement('label')
	label.style.cssText = 'display: grid; gap: 4px; font-size: 13px'
	label.append('Rows from a spreadsheet')
	const box = document.createElement('textarea')
	box.readOnly = true
	box.rows = 2
	box.value = sheetText
	box.style.cssText = 'font: 13px/1.5 ui-monospace, monospace; inline-size: 14em; resize: none'
	label.append(box)

	const status = document.createElement('p')
	status.textContent = 'Last report: Nothing pasted yet.'
	// A paste is one report with the reason `paste`, whatever its size.
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
		status.textContent = `Last report: ${detail.reason}: ${detail.value.length} cells`
	})

	host.append(table, label, status)
}
```

Drag from 120 under Week 1 to 90 under Week 2 and press Control or Command with C: a spreadsheet takes the four numbers. Then copy the text in the box, press West under Week 1 and paste: West and Central get two weeks each in one report with the reason paste.

## What it does

- **Copy.** Control or Command with C copies the selected cells as text, with tabs between cells and line breaks between rows, which every spreadsheet reads.
- **Paste.** Control or Command with V puts a block of such text into the cells from the first selected cell on; with `cellSelection`, the pasted cells become the range.
- **Cut.** In a sheet, Control or Command with X copies the cells and then empties them, so a cut and a paste in another place move a block.
- **All or nothing.** Each value passes the check of its column. One refusal stops the paste before any cell changes, and the table says why.
- **One report.** A paste, however large, is one report to the cell edit listener with the reason `paste`, and one step of the [history](./undo-and-redo.md).

## Use it

### Turn it on

Copy needs nothing: a table copies its active cell, or the range with [`cellSelection`](./cell-range.md). A paste needs cells that can be edited.

```ts
cellSelection: true,
editable: true,
```

`sheet` turns both on, and adds the cut key, Delete and the repeat of a block over a range ([The sheet options](./sheet-options.md)).

### Put the edits into your rows

The table never writes a row. A paste reaches `onCellEdit(edits, details)` as any edit does, with `details.reason` set to `paste`; `applyEdits` puts the values into your rows ([Editing](./cell-editing.md)).

```ts
onCellEdit: (edits, details) => {
	rows = applyEdits(rows, edits)
}
```

### Know what a copy holds

A copy holds the plain value of a cell, as the editor shows it, not the text of its format, so a paste into the same columns gives the same values. A group row gives an empty line. Without a range, a person who selected text on the page with the pointer copies that text, as on any page.

## Cut to move a block

In a sheet, Control or Command with X is a copy and then a clear with the reason `cut`: each cell gets the empty value of its column (`emptyValue`), with the check of the column. A paste in another place then reports the values there. A cell that cannot be edited keeps its value.

When a column refuses an empty value, nothing is cleared, and the text stays on the clipboard, as after a copy. Delete and Backspace on a cell clear the same way, with the reason `clear`.



## Paste one block over a range

A paste of one value fills every selected cell. In a sheet, a block that fits the range a whole number of times fills it too: copy two cells, select six, paste, and there are three copies.

Without a range, or when the block does not fit a whole number of times, the paste starts at the first selected cell and takes as much room as the block. A block that runs past the last row or column of the table is refused whole.



## Refuse a paste whole

Each value of a paste goes through the `parse` and the `schema` of its column, as a typed value does ([Check a value](./cell-editing.md#check-a-value)). Half of a paste is worse than none: one refusal stops the paste before any cell changes, and a person hears which column refused which text. A listener that calls `details.cancel()` refuses the whole paste too.

A paste also does nothing when no cell under it can be edited, when the block is larger than the table from that cell on, or when a line with values would land on a group row or a detail row, which holds no values. A cell that cannot be edited inside the block is skipped and keeps its value.



## Copy and paste from code

`copyCells()` returns the text of the selected cells, as a copy gives it; the app decides where it goes, for example `navigator.clipboard.writeText`. `pasteCells(text)` puts text in from the first selected cell on, as a paste does, and throws with the reason when a value is refused. `cutCells()` empties the cells and returns their text, and `clearCells()` empties them.

```ts
controller.selectCells({ rowId: 'g1', columnId: 'essay' }, { rowId: 'g3', columnId: 'exam' })
const text = controller.copyCells()
controller.selectCells({ rowId: 'g1', columnId: 'essay' })
controller.pasteCells(text)
```

A check that answers with a promise makes these methods return a promise.



With [formulas](./sheet-formulas.md), a copy remembers the formulas of its cells: a paste of that same text pastes the formulas, moved to their new cells, and a cut moves them unmoved, once.

## What's read out

After a copy a screen reader hears "3 cells copied.", after a paste "3 cells changed.", after a cut "3 cells cut." and after a clear "3 cells cleared.". A refusal is read out at once: "Nothing was pasted. Qty refuses "-5": …". The messages `cellsCopied`, `cellsPasted`, `cellsCut`, `cellsCleared`, `pasteRefused`, `pasteNowhere`, `pasteTooLarge`, `pasteOverRow`, `clearRefused` and `clearNowhere` write your own sentences ([messages](./reference-messages.md)).

## Examples

### Import from Excel

Empty rows wait for a list from a spreadsheet. The Import button selects the first cell and calls `pasteCells` with the text of the box, so the guest list arrives in one report.



### Supplier price list

A supplier writes prices as € 4,20. The `parse` of the column reads that text, so a person pastes the list as it came.



## Keyboard

| Key | What it does |
| --- | --- |
| Control or Command with C | Copies the selected cells, or the active cell |
| Control or Command with V | Pastes from the first selected cell on |
| Control or Command with X | Cuts: the text of a copy, then a clear (reason `cut`). With `sheet` |
| Delete, Backspace on a cell | Empties the selected cells (reason `clear`). With `sheet` |

Inside an open editor or a control in a cell, the keys are the field's.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `editable` | Lets a paste give cells values. A column can say otherwise |
| `cellSelection` | Lets a person select a block to copy or paste over |
| `sheet` | Adds the cut key, Delete and Backspace, and the repeat of a block over a range |
| `onCellEdit(edits, details)` | Gets a paste with the reason `paste`, a cut with `cut`, a clear with `clear` |

### Methods

| Method | What it does |
| --- | --- |
| `copyCells()` | The text of the selected cells, with tabs between cells and line breaks between rows |
| `pasteCells(text)` | Puts text into the cells from the first selected cell on. Throws with the reason when a value is refused |
| `cutCells()` | Empties the selected cells and returns their text |
| `clearCells()` | Empties the selected cells, each with the empty value of its column |

### Names

- **Exports:** `applyEdits`, `emptyValue`, and the types `TableEditDetails`, `TableEditReason`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=sheet).
