# Entry mode

Turn the table into a form for many cells at once, with Save and Cancel: a person moves with Tab and types.

The entry mode is for a table that a person fills in as a whole: the hours of a timesheet, the lines of an order, the numbers of a stock count. Turn it on and off with `entry` from your own Edit button; while it is on, cells can be edited as with `editable`, unless `editable` is false or a column says otherwise. Checks, reports and your own editors work as on [Editing](./cell-editing.md).

<Example name="entry-mode/entry" caption="Press Edit, then press a day: its editor opens. Type Sunday and press Tab: the day is saved and focus goes to the hours, where typing 7 replaces the value. Press Tab, then Save. Cancel puts every cell back." />

## What it does

- **Tab and Shift+Tab** on a cell and in the editor go to the next and the previous cell that can be edited, in reading order and across the rows. They pass over a cell that cannot be edited, a group row and a column that leads.
- **No trap.** From the last such cell Tab leaves the table, and from the first Shift+Tab: the table is never a trap. Inside a selected range of more than one cell, Tab walks the range.
- **One press** on a cell that can be edited opens its editor. A press with Shift, Control, Command or Alt, and a drag, keep their meaning, also with `cellSelection`.
- **A character** on a cell replaces its value, and Tab, Enter or a press elsewhere saves it, as without the mode.
- **An attribute.** The root has `data-entry`, so a style can show which cells take input.
- **A draft.** The table still never writes a row: your draft holds the edits until Save, and Cancel drops them.

## Use it

### Turn it on

Pass `entry` while the person edits, for example from an Edit button. `editable` defaults to it, so no other option is needed.

```ts
entry: editing
```

### Keep a draft

Keep a draft when the app needs Save and Cancel: display the rows with pending edits applied, commit them on Save, and discard them on Cancel. The example above shows how to keep this state in your framework. If the table accepts formulas, draft `cellFormulas` alongside the values so cancelling restores both.

<!-- framework:vue -->
`useEditDraft(rows, { getRowId?, formulas? })` holds the edits until a person saves them. It never changes one of your row objects. It reads the top level of your rows only, as `applyEdits` does, and finds a row by `getRowId`, else by its `id`, else by its place: pass the `getRowId` of the table when it has one.

- `rows` is the list to pass to the table: your rows, with the values of the draft in new objects.
- `onCellEdit` is the `@cell-edit` listener. It takes every report: an edit, a paste, a fill, a clear and an undo. For an edit of a row that it cannot find, such as a child row of a tree, it throws with the row id, and takes nothing of that report.

```ts
const draft = useEditDraft(rows)
// <Table :rows="draft.rows.value" :entry="editing" @cell-edit="draft.onCellEdit" />
```
<!-- /framework -->

### Show which cells take input

Style the cells that can be edited while the mode is on:

```css
[data-entry] [data-editable] {
	box-shadow: inset 0 -1px 0 slategray;
	cursor: text;
}
```

## Tab only to cells that take input

A column with `editable: false`, a computed column and a cell whose row says no through an `editable` function are skipped by Tab, so a person types only where a value goes.

<Example name="entry-mode/tab-order" caption="Press the width of Kitchen, then press Tab five times: focus goes to its length and its floor, past Area, which is computed, then to the width and the length of Hall. Hall's floor is laid already, so the last Tab goes to the width of Study." />

## Mark what changed

Your draft knows which cells differ from your rows. Give those cells a mark through `cellAttrs`, and show how many there are.

<!-- framework:vue -->
`count` is how many cells differ from your rows, and `changed(rowId, columnId)` says whether one does, for a mark through `cellAttrs`. A cell set back to its first value no longer differs.
<!-- /framework -->

<Example name="entry-mode/changes" caption="Press Ada's Math score, select its text, type 90 and press Enter: the cell is marked and the line says 1 changed. Change it back to 78: the mark goes and the line says 0 changed." />

## Save or cancel

Save gives the edits against your rows, one for each cell that differs; put them in with `applyEdits` or send them to your server. Cancel empties the draft, and every cell shows your rows again.

<!-- framework:vue -->
- `save()` gives the edits against your rows, one for each cell that differs, and empties the draft: pass them to `applyEdits`, or to your server. `cancel()` empties the draft.
- **New rows while a draft is open:** the draft is kept by row id and column id and stays over the new rows. A cell whose new value is the value of the draft no longer differs, and a cell of a row that is gone counts no more and is not saved.
<!-- /framework -->

<Example name="entry-mode/cancel" caption="Change the adult fares of two routes, then press Cancel: both come back. Change the child fare of Lyon to Geneva to 16 and press Save: the list under the table shows that one edit, from 15.5 to 16." />

## Draft formulas too

With [formulas](./sheet-formulas.md), the draft holds the formulas of the cells with their values, so Cancel restores both.

<!-- framework:vue -->
Pass your formulas as `useEditDraft(rows, { formulas })` (a ref of your `CellFormulas`), give the table `:cell-formulas="draft.formulas.value"` and `@cell-formulas-change="draft.onCellFormulasChange"`. The draft then holds the formulas with the values, both layers of `cellFormulas`: a formula of a cell and a formula of a column wait for Save, and your formulas do not change before it. `changed` is true also for a cell whose formula differs and whose value does not, `count` counts such a cell once and adds each column whose formula differs, and `changedColumn(columnId)` marks such a column. `save()` gives an edit with `formula` (a text, or `null` for one that went) for each cell whose formula differs, and `saved.formulas`, the formulas to keep: store them as your `cellFormulas`. `cancel()` drops the values and the formulas together. The cells that a changed cell recalculates come through `@cell-edit` and wait in the draft as well. A formula that you pass meanwhile shows where the draft has none, and one that you now hold as the draft does no longer differs.

```ts
const draft = useEditDraft(rows, { formulas })
function save() {
	const saved = draft.save()
	rows.value = applyEdits(rows.value, saved)
	formulas.value = saved.formulas ?? {}
}
```
<!-- /framework -->

## Examples

### Order form

An order whose quantities and notes a person changes in one go. The total reads the draft, so it follows each edit before Save, and Discard puts the order back.

<Example name="entry-mode/order" caption="Press Edit order, then press the quantity of Notebooks A5, select its text, type 25 and press Tab: the total grows at once and focus goes to the note. Press Discard: the quantity and the total come back." />

### Stock count

A count of a shelf: only Counted takes input, so Tab walks down that column, row by row, and a gap below zero turns red.

<Example name="entry-mode/stock-count" caption="Press the Counted cell of Copy paper, type 38 and press Tab: the gap shows -2 in red and focus goes to the count of Toner. Type 12, press Tab, then press Submit 2: the line says Submitted 2 counts." />

## Keyboard

| Key | In the entry mode |
| --- | --- |
| Tab on a cell or in the editor | Goes to the next cell that can be edited, across the rows; the editor saves first. From the last one, leaves the table |
| Shift+Tab | The same, to the cell before. From the first one, leaves the table |
| A press on a cell | Opens its editor. With Shift, Control, Command or Alt, or in a drag, it keeps its meaning |
| A character | Replaces the value of the cell |
| Tab inside a range of more than one cell | Walks the range |

The other keys of the editor work as on [Editing](./cell-editing.md#keyboard).

## API reference

### Options

| Option | What it does |
| --- | --- |
| `entry` | Turns the mode on. Defaults to false |
| `editable` | Defaults to `entry`, so cells can be edited while it is on. `false` keeps them closed |

### Attributes

- `data-entry` on the root in the entry mode.
- `data-editable` on a cell that can be edited.

### Names

<!-- framework:vue -->
- **Draft helper:** `useEditDraft`, `EditDraft`, `EditDraftOptions`, `EditDraftSave`.
<!-- /framework -->

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=edit).
