# Editing

Let a person change the value of a cell, check it first, and put it into your rows.

The table never writes a row. It reports the edits, and the app decides whether to apply them to its rows. `applyEdits` does that for plain rows.

<Example name="cell-editing/prices" caption="Double-press a price, type 7, and press Enter. The line under the table says what changed. Type -1 and the editor stays open with the reason. Product names cannot be edited." />

## Turn it on

- `editable` on the table lets a person edit every cell. `editable` on a column says otherwise for its cells: `false`, or a function `(row) => boolean` for some rows.
- The core `onCellEdit` callback gets `(edits, details)`. Each edit has `rowId`, `columnId`, `row` (your object, as it was before), `column`, `value` and `previous`. `details.reason` says how it came: `enter-key`, `tab-key`, `focus-out`, `paste` or `imperative`. `details.cancel()` refuses the edit.
- `applyEdits(rows, edits, getRowId?)` returns a new array with a new object for each row that changed. The other rows stay the same objects. It finds the row of an edit by its object, and by its id when the object was replaced already. Pass the `getRowId` of the table when it has one. It reads the top level only: the child rows of a tree need your own code.

<!-- framework:vue -->
Listen for `@cell-edit` on `Table` to receive the edits and details.
<!-- /framework -->

<!-- framework:web-components -->
Listen for the `celledit` DOM event. Its `detail.value` holds the edits, and `detail.reason` says what triggered them. Call `event.preventDefault()` to refuse the report.
<!-- /framework -->

## Keys

| Key | On a cell that can be edited |
| --- | --- |
| Enter, F2 or a double press | Opens the editor with the value |
| A character | Opens the editor with that character |
| Enter in the editor | Saves, and focus goes back to the cell |
| Tab, Shift+Tab in the editor | Saves and goes to the next or the cell before |
| Escape in the editor | Closes it and puts the value back |
| A press elsewhere | Saves |

The arrows in the editor move the caret. Without an editor, Tab leaves the table; in the [entry mode](./cell-editing.md#an-entry-mode-with-save-and-cancel) it goes to the next cell that can be edited.

## Check a value

A text becomes a value in two steps:

1. `parse(text, row)` of the column makes the value. Without it, the value that the cell holds now decides: a number stays a number, a boolean a boolean, a date a date, and anything else gets the text. An empty text empties a number or a date.
2. `schema` of the column checks the value. Any Standard Schema works: Zod, Valibot, ArkType. A refusal keeps the editor open with the message of the schema.

A check can answer with a promise. The editor then waits (`data-checking`), and Escape takes the edit back.

`numberKeyboard: true` on a column gives the field of its editor `inputmode="decimal"`, so a phone shows its number keyboard. The field stays a text field and never `type="number"`.

## Your own editor

In the [reference implementation](./reference-implementation.md), `editor` and `edit-{column id}` replace the built-in editor for every column or just one. They get `row`, `column`, `value`, `text`, `error`, `checking`, `mode`, `typed`, `inputMode`, `save(value, event)` and `cancel()`. The control must take focus itself. A `save` goes through the same check as the field of the table.

## From code

`controller.editCell(rowId, columnId, value)` gives a cell a value with the check of its column, and reports it with the reason `imperative`. It throws with the reason when the value is refused. `startEdit` opens the editor of a cell in view, and `cancelEdit` closes it.

## An entry mode with Save and Cancel

`entry` turns the table into a form for many cells at once: a person moves with Tab and types. Turn it on and off from your own Edit button; while it is on, cells can be edited as with `editable`, unless `editable` is false or a column says otherwise.

<Example name="cell-editing/entry" caption="Press Edit, then press a day: its editor opens. Type Sunday and press Tab: the day is saved and focus goes to the hours, where typing 7 replaces the value. Press Tab, then Save. Cancel puts every cell back." />

- **Tab and Shift+Tab** on a cell and in the editor go to the next and the previous cell that can be edited, in reading order and across the rows. They pass over a cell that cannot be edited, a group row and a column that leads. From the last such cell Tab leaves the table, and from the first Shift+Tab: the table is never a trap. Inside a selected range of more than one cell, Tab walks the range.
- **One press** on a cell that can be edited opens its editor. A press with Shift, Control, Command or Alt, and a drag, keep their meaning, also with `cellSelection`.
- **A character** on a cell replaces its value, and Tab, Enter or a press elsewhere saves it, as without the mode.
- The root has `data-entry`, so a style can show which cells take input: `[data-entry] [data-editable]`.

Keep a draft when the app needs Save and Cancel: display the rows with pending edits applied, commit them on Save, and discard them on Cancel. The example above shows how to keep this state in your framework. If the table accepts formulas, draft `cellFormulas` alongside the values so cancelling restores both.

<!-- framework:vue -->
`useEditDraft(rows, { getRowId?, formulas? })` holds the edits until a person saves them. It never changes one of your row objects. It reads the top level of your rows only, as `applyEdits` does, and finds a row by `getRowId`, else by its `id`, else by its place: pass the `getRowId` of the table when it has one.

- `rows` is the list to pass to the table: your rows, with the values of the draft in new objects.
- `onCellEdit` is the `@cell-edit` listener. It takes every report: an edit, a paste, a fill, a clear and an undo. For an edit of a row that it cannot find, such as a child row of a tree, it throws with the row id, and takes nothing of that report.
- `count` is how many cells differ from your rows, and `changed(rowId, columnId)` says whether one does, for a mark through `cellAttrs`. A cell set back to its first value no longer differs.
- `save()` gives the edits against your rows, one for each cell that differs, and empties the draft: pass them to `applyEdits`, or to your server. `cancel()` empties the draft.
- **New rows while a draft is open:** the draft is kept by row id and column id and stays over the new rows. A cell whose new value is the value of the draft no longer differs, and a cell of a row that is gone counts no more and is not saved.
- **Formulas:** pass your formulas as `useEditDraft(rows, { formulas })` (a ref of your `CellFormulas`), give the table `:cell-formulas="draft.formulas.value"` and `@cell-formulas-change="draft.onCellFormulasChange"`. The draft then holds the formulas with the values, both layers of `cellFormulas`: a formula of a cell and a formula of a column wait for Save, and your formulas do not change before it. `changed` is true also for a cell whose formula differs and whose value does not, `count` counts such a cell once and adds each column whose formula differs, and `changedColumn(columnId)` marks such a column. `save()` gives an edit with `formula` (a text, or `null` for one that went) for each cell whose formula differs, and `saved.formulas`, the formulas to keep: store them as your `cellFormulas`. `cancel()` drops the values and the formulas together. The cells that a changed cell recalculates come through `@cell-edit` and wait in the draft as well. A formula that you pass meanwhile shows where the draft has none, and one that you now hold as the draft does no longer differs.

```ts
const draft = useEditDraft(rows, { formulas })
function save() {
	const saved = draft.save()
	rows.value = applyEdits(rows.value, saved)
	formulas.value = saved.formulas ?? {}
}
```
<!-- /framework -->

## Attributes

- `data-entry` on the root in the entry mode.
- `data-editable` on a cell that can be edited, `data-editing` while its editor is open, `data-checking` while a check runs.
- The editor is `[data-slot='table-editor']`, with `aria-invalid` and `data-invalid` after a refusal. Its name is "Edit Price" (message `editCell`).
- The reason of a refusal is `[data-slot='table-edit-error']`, which the editor names with `aria-errormessage`.

## Names

- **Exports:** `applyEdits`, `cellValue`, `emptyValue`, and the types `TableEditDetails`, `TableEditReason`, `StandardSchemaV1`.

<!-- framework:vue -->
- **Draft helper:** `useEditDraft`, `EditDraft`, `EditDraftOptions`, `EditDraftSave`.
<!-- /framework -->

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=edit).
