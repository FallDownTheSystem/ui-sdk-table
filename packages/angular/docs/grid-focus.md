# Grid focus

Let a person move through the table with the keys of a grid, and pass it with one press of Tab.

The table is a grid: one cell holds the tab stop, and the arrow keys move between the cells. Tab goes into the table and out of it again, as one stop of the page. A roster, a calendar, an inbox or a price list reads cell by cell this way. Every table has it; there is no prop to turn on.

```angular-ts title="roster.ts"
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { type CellRef, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Week = {
	id: string
	name: string
	mon: string
	tue: string
	wed: string
	thu: string
	fri: string
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
	{ id: 'thu', header: 'Thu' },
	{ id: 'fri', header: 'Fri' },
]

const roster: Week[] = [
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Off', thu: 'Late', fri: 'Late' },
	{ id: 'ben', name: 'Ben', mon: 'Late', tue: 'Off', wed: 'Early', thu: 'Early', fri: 'Night' },
	{ id: 'cleo', name: 'Cleo', mon: 'Night', tue: 'Night', wed: 'Late', thu: 'Off', fri: 'Early' },
	{ id: 'dev', name: 'Dev', mon: 'Off', tue: 'Late', wed: 'Night', thu: 'Night', fri: 'Off' },
]

// The view names the active cell by id, so the line reads it from the data.
function describe(cell: CellRef | null | undefined) {
	if (!cell) return 'No shift is active.'
	const person = roster.find((row) => row.id === cell.rowId)
	const day = columns.find((column) => column.id === cell.columnId)
	return `${person?.name}, ${day?.header}`
}

@Component({
	selector: 'app-grid-focus-roster',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Shift roster"
			[rows]="roster"
			[columns]="columns"
			[controller]="controller"
		></table>
		<p data-testid="active">Active: {{ said() }}</p>
	`,
})
export default class RosterTable {
	readonly roster = roster
	readonly columns = columns
	readonly controller = createTableController()
	readonly active = signal<CellRef | null>(null)
	readonly said = computed(() => describe(this.active()))

	constructor() {
		const read = () => this.active.set(this.controller.getView()?.activeCell ?? null)
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
```

Press Ada's Mon cell, then press the right arrow twice and the down arrow once: the line under the table reads Ben, Wed. Press End, then Control with Home: Ben, Fri, then the Name header, which is no data cell, so the line says no shift is active.

## What it does

- **One tab stop.** Only the active cell has `tabindex="0"`, so a table with hundreds of cells takes one press of Tab to pass. Tab goes in to that cell and out of the table again.
- **Arrow keys.** Each arrow moves one cell, through the header rows and the body. In right-to-left text, Left and Right follow the reading direction.
- **Longer jumps.** Home and End go to the ends of the row, with Control or Command to the first and the last cell of the table. Page Up and Page Down move a page of rows.
- **Enter.** On a sortable header, Enter sorts. On a row that opens, Enter opens or closes it. On a cell with a control, Enter goes into the control.
- **Controls own their keys.** A key from a control inside a cell, such as a button or a field, belongs to that control.
- **Focus comes back.** When a change of the table takes focus away, such as a sort that moved the row, focus goes back to the active cell.

## Use it

### Nothing to turn on

Every table is a grid. Render it, and the keys work: the root has the role `grid` (`treegrid` with child rows or groups), and each cell knows its row and column (`aria-rowindex`, `aria-colindex`).

### Read the active cell, if you need it

`activeCell` of the view is the cell with the tab stop, `{ rowId, columnId }`, when it is a cell of a data row, else `null` (a header, a group row). Read it to show what the person is on, as the hero does.

```ts
const cell = controller.getView().activeCell
```

### Show it

The active cell has `data-active`. The browser draws a focus ring while the cell has focus; style `data-active` to keep a mark when focus is elsewhere, for example on a button beside the table.

```css
[data-slot='table-cell'][data-active] {
	outline: 2px solid royalblue;
	outline-offset: -2px;
}
```

## Jump through long lists

Home and End go to the first and the last cell of the row; with Control or Command, to the first and the last cell of the table. Page Up and Page Down move by the rows of one page: `pageSize` of the `page` state, else ten. A key that moves focus out of view scrolls the cell into view, past a sticky header or a pinned column.



## Enter on headers and rows

Enter on the header of a sortable column sorts by it. Enter on a row that opens (a row with child rows, a detail row or a group) opens or closes it, from any cell of the row. A header or a row often holds a button for the pointer; Enter on the cell does the same, so the keyboard needs no second stop.



## Controls inside a cell

A key from a control inside a cell belongs to that control: arrows move the caret of a field, Space presses a button. Focus is in one of two places: on the cell, where arrows move between cells, or inside it. Enter or F2 on a cell goes into its first control; Escape or F2 in the control comes back to the cell. On Tab, the controls leave the tab order for that one key, so Tab still leaves the table; and focus that comes in from outside onto a control goes to the cell with the tab stop.



## Focus after a change

A change of the rows or the columns can remove the element that has focus: a sort that moved the row, a row that went away. The browser then gives focus to the page, and the keyboard loses its place. The grid looks one frame after the change, and when focus was in the table and is nowhere now, it goes to the active cell.

The grid gives focus back only when a change of the table took it away. A press elsewhere or a Tab key in between leaves focus where the person put it.



## Right to left

Left and Right follow the reading direction of the table. In `dir="rtl"`, the right arrow moves to the cell before, which is on the left of the screen; Home and End still go to the start and the end of the row. The table reads the direction from the page, so nothing needs a prop.

## Examples

### Month calendar

A month as a grid of days. The arrows move by a day and by a week, and the line under it reads the plans of the active day from `activeCell`.



### Mail with a preview

An inbox where the preview follows the row of the active cell, so a person reads mail after mail with the up and down arrows alone.



## Keyboard

| Key | What it does |
| --- | --- |
| Tab | Goes into the table, to the cell that holds the tab stop, and out again |
| The arrows | Move one cell. In right-to-left text, Left and Right follow the reading direction |
| Home, End | The first and the last cell of the row |
| Control or Command with Home, End | The first and the last cell of the table |
| Page Up, Page Down | The rows of one page up or down: `pageSize` of the `page` state, else ten |
| Enter on a header | Sorts a sortable column |
| Enter on a row | Opens or closes a row with child rows, a detail row or a group |
| Enter or F2 on a cell with a control | Goes into the control |
| Escape or F2 in a control | Comes back to the cell |

A key from a control inside a cell belongs to that control. Space on a row selects it: see [Row selection](./row-selection.md#keyboard). Shift with a key grows a range of cells: see [Cell range](./cell-range.md#keyboard).

## API reference

### View

| Field | What it holds |
| --- | --- |
| `activeCell` | The cell with the tab stop, `{ rowId, columnId }`, when it is a cell of a data row, else `null` |

### Attributes

- `role="grid"` on the table, or `treegrid` with child rows or groups.
- `tabindex="0"` on the cell with the tab stop, `tabindex="-1"` on the others.
- `data-active` on the active cell.
- `aria-rowindex` on each row and `aria-colindex` on each cell.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
