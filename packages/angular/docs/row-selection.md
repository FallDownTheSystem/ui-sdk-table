# Row selection

Let a person select one row or many, with a checkbox, Space or code.

A selection is how a person points at rows to act on together: mails to archive, tickets to close, a plan to buy, a colleague to assign. Turn it on with `selection`, as `'single'` or `'multiple'`.

```angular-ts title="select.ts"
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/angular/checkbox'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Mail = { id: string; from: string; subject: string; locked: boolean }

const mails: Mail[] = [
	{ id: 'm1', from: 'Ada', subject: 'The plan for May', locked: false },
	{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', locked: true },
	{ id: 'm3', from: 'Maya', subject: 'Photos of the trip', locked: false },
	{ id: 'm4', from: 'Leo', subject: 'Lunch on Friday?', locked: false },
]

const columns: ColumnDef<Mail>[] = [
	// A lead column stays first, and holds the checkbox of its row.
	{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
	{ id: 'from', header: 'From' },
	{ id: 'subject', header: 'Subject' },
]

// A locked mail cannot be picked.
const canSelect = (mail: Mail) => !mail.locked

@Component({
	selector: 'app-row-selection-select',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Checkbox, CheckboxIndicator, Table, TableSlot],
	template: `
		<p role="status">{{ selected().length }} picked</p>
		<table
			uiReferenceTable
			aria-label="Inbox"
			selection="multiple"
			[rows]="mails"
			[columns]="columns"
			[controller]="controller"
			[canSelect]="canSelect"
			[(selected)]="selected"
		>
			<ng-template uiTableSlot="header-pick">
				<button
					uiCheckbox
					aria-label="Pick every mail"
					[checked]="all()"
					(checkedChange)="$event === true ? controller.selectAll() : controller.clearSelection()"
				>
					<span uiCheckboxIndicator>
						<svg
							aria-hidden="true"
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								[attr.d]="all() === 'indeterminate' ? 'M4 8h8' : 'M3.5 8.5 6.5 11.5 12.5 4.5'"
							/>
						</svg>
					</span>
				</button>
			</ng-template>
			<ng-template uiTableSlot="col-pick" [uiTableSlotRows]="mails" let-cell>
				@if (canSelect(cell.row)) {
					<button
						uiCheckbox
						[attr.aria-label]="'Pick the mail from ' + cell.row.from"
						[checked]="cell.selected"
						(checkedChange)="cell.toggleSelected()"
					>
						<span uiCheckboxIndicator>
							<svg
								aria-hidden="true"
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
							</svg>
						</span>
					</button>
				}
			</ng-template>
		</table>
	`,
})
export default class InboxTable {
	readonly mails = mails
	readonly columns = columns
	readonly canSelect = canSelect
	readonly controller = createTableController()
	readonly selected = signal<string[]>([])
	readonly all = computed(() => {
		const count = this.selected().length
		if (count === 0) return false
		return count === this.view()?.selectable.length ? true : 'indeterminate'
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
```

Check Ada and Maya. The box in the header shows that some mails are picked; press it to pick every mail that is not locked. The mail from Tomas is locked.

## What it does

- **Single or multiple.** `selection="single"` keeps one row at a time, and a new choice takes the place of the old one. `'multiple'` keeps as many as the person picks. Without `selection`, rows cannot be selected.
- **Rows that stay out.** `canSelect(row)` keeps a row out of every selection: from a checkbox, a key, `selectAll` and code.
- **Keyboard.** Space on a row selects it or takes it out; with Shift, it selects the rows from the last one. Space on a group row selects the rows of the group.
- **Checkboxes.** Custom cell content gets `selected` and `toggleSelected(event?)`, so a checkbox in a column that leads stays in step.
- **Attributes.** A selected row has `aria-selected="true"` and `data-selected`, so a style tints it and a screen reader hears it.
- **Hidden rows keep it.** A selected row that a filter hides stays selected: the person did not see it go.

## Use it

### Turn it on

Give the table `selection`. A press on a row does not select it; Space does, and a checkbox does through `toggleSelected`.

```ts
selection: 'multiple'
```

### Keep the selection, if you need it

The state is `selected`: the ids of the selected rows. Leave it to the table, or hold it yourself with `selected` and `onSelectedChange`, as every state of the table works ([State and events](./state-and-events.md)). The view has it too, as `selected`.

### Show it

Put a checkbox in a column with `lead: true`, so it stays first, and render it with custom [cell content](./cells-and-slots.md): it receives `selected` and `toggleSelected(event?)`. Style the row by its attribute:

```css
[data-slot='table-row'][data-selected] {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
```

## One row or many

With `selection: 'single'`, a choice takes the place of the one before, and `selected` holds one id at most. Use it for a choice that is one thing: a plan, an address, a file to open. `selectAll` needs `'multiple'`, and so does `selectRows` with more than one id.



## Keep rows out

`canSelect(row)` says which rows can be selected. A row that it refuses has no `aria-selected` at all, Space and `selectAll` pass over it, and `select`, `toggleSelected` and `selectRows` throw for it with a message that names the row.



## Select from code

`select(rowId)` selects one row in place of the selection. `toggleSelected(rowId, event?)` adds a row or takes it away. `selectRows(rowIds)` adds rows beside the selected ones, and `deselectRows(rowIds)` takes rows out, each in one change. `selectAll()` selects the rows that pass the filters and can be selected: `selectable` of the view. `clearSelection()` takes every row out.

```ts
controller.selectRows(['i2', 'i4'])
controller.deselectRows(['i1', 'i5'])
controller.select('i3')
```



An agent selects rows with the same methods. See [Agents](https://ui-sdk-table.fdts.dev/docs/agents.md).

## Group rows

With `selection: 'multiple'` and [groups](./groups-and-totals.md), Space on a group row selects the rows of the group that can be selected, or takes them all out when every one of them is selected. The rows of other groups stay as they are. A group row holds no row of its own, so it has no `aria-selected`.



## Respond to a change

`onSelectedChange(value, details)` runs for every change. `details.reason` says how it came: `list-navigation` for Space, `item-press` for `toggleSelected` with the event of a press, `imperative` for code. `details.cancel()` refuses the change.

## Ranges of cells

With `cellSelection`, a person selects a block of cells rather than rows: Shift with an arrow, or a drag. Its cells have `data-selected` and `data-range-edge`, and its state is `cellRange`; see [Cell range](./cell-range.md). Control or Command with C copies it as text, with tabs between cells and line breaks between rows, and with `editable` too, Control or Command with V pastes into it; see [Copy and paste](./copy-and-paste.md). Both can be on with `selection`: Space on a row still selects the row.

## Examples

### Bulk actions bar

A list of tickets where the bar above the table turns into actions while rows are selected. Each action changes the rows of the owner and clears the selection.



### Assign to a person

A picker with `selection: 'single'` and `canSelect`: a person who is away cannot be chosen, and the button names the choice.



## Keyboard

| Key | What it does |
| --- | --- |
| Space on a row | Selects the row, or takes it out, with `selection` |
| Shift with Space on a row | Selects the rows from the last one, with `selection="multiple"` |
| Space on a group row | Selects the rows of the group, with `selection="multiple"` |

The keys that move between cells are on [Grid focus](./grid-focus.md#keyboard).

## API reference

### Options

| Option | What it does |
| --- | --- |
| `selection` | `'single'` or `'multiple'`. Without it, rows cannot be selected |
| `canSelect(row)` | Which rows can be selected |
| `selected`, `defaultSelected` | The ids of the selected rows |
| `onSelectedChange(value, details)` | Runs for every change |

### Methods

| Method | What it does |
| --- | --- |
| `select(rowId)` | Selects one row in place of the selection |
| `toggleSelected(rowId, event?)` | Adds a row to the selection, or takes it away |
| `selectRows(rowIds)` | Selects rows beside the selected ones, in one change |
| `deselectRows(rowIds)` | Takes rows out of the selection, in one change |
| `selectAll()` | Selects every row that passes the filters and can be selected. Needs `'multiple'` |
| `clearSelection()` | Takes every row out of the selection |

### View

| Field | What it holds |
| --- | --- |
| `selected` | The ids of the selected rows |
| `selectable` | The ids of the rows that `selectAll` selects |

### Attributes

- `aria-selected` on a row that can be selected (`"true"` or `"false"`), and `data-selected` on a selected row.

### Names

- **Slot props:** `selected` and `toggleSelected(event?)` of custom cell content.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
