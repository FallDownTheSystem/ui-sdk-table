# Fill

Let a person drag the corner of a range to fill more cells, with a series where the values have one step.

Use it in a sheet where rows repeat a value or go on with a series: weeks, days, numbers.

```tsx title="fill.tsx"
'use client'

import { useState } from 'react'
import { createTableController } from 'ui-sdk-table-react'
import { Table } from 'ui-sdk-table-react/reference'
import { applyEdits, type ColumnDef } from 'ui-sdk-table-core'
import { Button } from '@ui-sdk/react/button'

type Lesson = { id: string; week: number | null; day: string; room: string }

const columns: ColumnDef<Lesson>[] = [
	{ id: 'week', header: 'Week', format: 'integer' },
	{ id: 'day', header: 'Day' },
	{ id: 'room', header: 'Room' },
]

const initialRows: Lesson[] = [
	{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
	{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
	{ id: 'l3', week: null, day: '', room: '' },
	{ id: 'l4', week: null, day: '', room: '' },
	{ id: 'l5', week: null, day: '', room: '' },
]

const styles = `
.demo-fill-fill td { position: relative; }
.demo-fill-fill td[data-selected] { background: var(--picked, light-dark(#dbeafe, #24375b)); }
.demo-fill-fill [data-slot='table-fill-handle'] {
 position: absolute;
 inset-block-end: -3px;
 inset-inline-end: -3px;
 width: 8px;
 height: 8px;
 background: Highlight;
 cursor: crosshair;
 touch-action: none;
 z-index: 1;
}
`

export default function Fill() {
	const [rows, setRows] = useState<Lesson[]>(initialRows)
	const [controller] = useState(createTableController)
	function fillDown() {
		controller.selectCells({ rowId: 'l1', columnId: 'week' }, { rowId: 'l5', columnId: 'room' })
		void controller.fillCells('down', 2)
	}
	return (
		<div className="demo-fill-fill">
			<style>{styles}</style>
			<div>
				<Button onClick={() => fillDown()}>Fill down from two rows</Button>
			</div>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Lessons of a course"
				sheet
				controller={controller}
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
```

Press Fill down from two rows: weeks 3, 4 and 5 and the days 2027-01-18, 01-25 and 02-01 follow, and the rooms repeat A1, B2. Or select a cell and drag the small square at its corner down.

## The handle

The fill handle is the part `[data-slot='table-fill-handle']`: an empty `span` inside the cell at the end corner of the selected cells.

- Place it with `position: absolute` at `inset-block-end` and `inset-inline-end` of its cell, which needs `position: relative`. The logical sides put it at the left corner from right to left.
- Give it `touch-action: none`.
- Setting `fillHandle` to `'vertical'` or `'horizontal'` keeps the handle and the keys on one axis. Set it to `false` to disable both even with `sheet`.

## A drag

- A drag fills along the rows or along the columns, whichever the pointer went further on.
- While it runs, the table has `data-filling`. Each cell that would be filled has `data-fill-target` and `data-fill-edge` (`top`, `right`, `bottom`, `left`), so a line around the target is the same CSS as the line around a range.
- Near an edge of the scroll frame the table scrolls, also with a row window.
- Escape ends the drag and changes nothing.

## What it writes

- A source of one line repeats.
- A source of two or more lines goes on when it is numbers with one step (also negative, a fraction, upward and backward) or days with one step: `2028-02-22`, `2028-02-29` goes on with `2028-03-07`. Everything else repeats in its order.
- A fill along the rows passes values. A fill along the columns passes text through the `parse` of the next column.
- A cell that cannot be edited keeps its value and its place in the line.
- A fill from pinned rows into the rows of the list is refused: they are no neighbours in the data.

## All or nothing, one step

Each value passes the schema of its column. One refusal stops the fill before any cell changes, and the table says which column refused which text. A fill is one report to the cell edit listener with the reason `fill`, and one step of the history. Its undo puts back the values of before, also for rows that were sorted, filtered or removed since.

## From code

`controller.fillCells('down' | 'up' | 'forward' | 'back', source = 1)` fills the selected cells from their first `source` lines. It works without the `fillHandle` option, which is about the handle and the keys. It throws for one selected line, for a wrong direction (with the valid ones), and with the reason of a refusal.

## Keys

| Key | With `fillHandle` |
| --- | --- |
| Control or Command with D | Fills the selected cells down from their first row |
| Control or Command with R | Fills the selected cells forward from their first column |
| Escape during a drag | Ends the drag and changes nothing |

With one line selected the keys stay the browser's: Control+R is its reload.

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=sheet).

## Names

- **Attributes:** `data-filling` on the table; `data-fill-target` and `data-fill-edge` on a cell; the part `table-fill-handle`.
- **Exports:** `fillValues`, `fillLine`, `TableFillHandle`, and the types `FillWay`, `FillDirection`, `FillDraft`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, callbacks and render functions, see the [React API reference](./api-react.md).
