# Editing

Let a person change the value of a cell, check it first, and put it into your rows.

Editing is how a person fixes a price, counts stock, renames a task or corrects a typo where the value stands, without a form beside the table. Turn it on with `editable`. The table never writes a row. It reports the edits, and the app decides whether to apply them to its rows. `applyEdits` does that for plain rows.

<Example name="cell-editing/prices" caption="Double-press a price, type 7, and press Enter. The line under the table says what changed. Type -1 and the editor stays open with the reason. Product names cannot be edited." />

## What it does

- **Opening.** Enter, F2 or a double press opens the editor of a cell with its value; a character opens it with that character.
- **Checking.** The text becomes a value through `parse` of the column, and the `schema` of the column checks it. A refusal keeps the editor open with the reason.
- **Reporting.** A value that passes is reported through `onCellEdit`, with the reason it came: a key, a press elsewhere, a paste or code.
- **Your rows.** The table never writes a row. The app puts the values in, with `applyEdits` or its own code, or refuses them.
- **Your own editor.** A slot replaces the text field for every column or for one, and its save goes through the same check.
- **Focus.** Enter saves and focus goes back to the cell; Tab saves and goes to the next cell. In the [entry mode](./entry-mode.md) a whole table becomes a form.

## Use it

### Turn it on

`editable` on the table lets a person edit every cell. `editable` on a column says otherwise for its cells: `false`, or a function `(row) => boolean` for some rows.

```ts
editable: true,
columns: [
	{ id: 'name', header: 'Product', editable: false },
	{ id: 'price', header: 'Price' },
],
```

### Put the edits into your rows

The core `onCellEdit` callback gets `(edits, details)`. Each edit has `rowId`, `columnId`, `row` (your object, as it was before), `column`, `value` and `previous`. `details.reason` says how it came: `enter-key`, `tab-key`, `focus-out`, `paste` or `imperative`. `details.cancel()` refuses the edit.

`applyEdits(rows, edits, getRowId?)` returns a new array with a new object for each row that changed. The other rows stay the same objects. It finds the row of an edit by its object, and by its id when the object was replaced already. Pass the `getRowId` of the table when it has one. It reads the top level only: the child rows of a tree need your own code.

```ts
onCellEdit: (edits) => {
	rows = applyEdits(rows, edits)
}
```

<!-- framework:vue -->
Listen for `@cell-edit` on `Table` to receive the edits and details.
<!-- /framework -->

<!-- framework:web-components -->
Listen for the `celledit` DOM event. Its `detail.value` holds the edits, and `detail.reason` says what triggered them. Call `event.preventDefault()` to refuse the report.
<!-- /framework -->

### Show it

A cell that can be edited has `data-editable`, `data-editing` while its editor is open and `data-checking` while a check runs. The editor is `[data-slot='table-editor']`, and the reason of a refusal is `[data-slot='table-edit-error']`.

```css
td[data-editable] {
	cursor: text;
}
[data-slot='table-edit-error'] {
	color: firebrick;
}
```

## Check a value

A text becomes a value in two steps:

1. `parse(text, row)` of the column makes the value. Without it, the value that the cell holds now decides: a number stays a number, a boolean a boolean, a date a date, and anything else gets the text. An empty text empties a number or a date. A `parse` that throws refuses the text, and its message is the reason.
2. `schema` of the column checks the value. Any Standard Schema works: Zod, Valibot, ArkType. A refusal keeps the editor open with the message of the schema.

```ts
{ id: 'grams', header: 'Weight (g)', format: 'integer', parse: grams, schema: upTo30kg }
```

<Example name="cell-editing/weights" caption="Double-press the weight of Ada's parcel, type 1.2 kg and press Enter: the cell shows 1,200. Type heavy and press Enter: the editor stays open with the reason of parse. Type 40 kg: the schema refuses it." />

`numberKeyboard: true` on a column gives the field of its editor `inputmode="decimal"`, so a phone shows its number keyboard. The field stays a text field and never `type="number"`.

## Check on a server

A check can answer with a promise: a schema whose `validate` is `async` asks your server whether a name is free. The editor then waits (`data-checking`), and Escape takes the edit back.

```css
td[data-checking] {
	background: lightyellow;
}
```

<Example name="cell-editing/handles" caption="Double-press Maya's handle, type ada and press Enter: the cell says Checking for a moment, then the editor stays open because ada is taken. Type ada_l and press Enter: it saves." />

## Your own editor

In the [reference implementation](./reference-implementation.md), `editor` and `edit-{column id}` replace the built-in editor for every column or just one. They get `row`, `column`, `value`, `text`, `error`, `checking`, `mode`, `typed`, `inputMode`, `save(value, event)` and `cancel()`. The control must take focus itself. A `save` goes through the same check as the field of the table.

<Example name="cell-editing/own-editor" caption="Press the status of order 1041 and press Enter: a list opens in the cell. Pick Shipped: it saves at once and the cell shows Shipped. Escape closes the list and keeps the status." />

## Edit from code

`controller.editCell(rowId, columnId, value)` gives a cell a value with the check of its column, and reports it with the reason `imperative`. It throws with the reason when the value is refused. `startEdit` opens the editor of a cell in view, and `cancelEdit` closes it.

```ts
controller.editCell('tea', 'stock', 50)
controller.startEdit('coffee', 'price')
```

<Example name="cell-editing/from-code" caption="Press Add 10 tea: the stock of Green tea goes from 40 to 50 and the line says imperative. Press Set tea to -5: nothing changes and the line shows the refusal. Press Edit coffee price: its editor opens." />

## What's read out

The editor has a name: "Edit Price" (message `editCell`). A refusal is read out at once, and the editor names it with `aria-errormessage`. The words come from the schema or from `parse`, else from the messages `notNumber`, `notDate` and `notBoolean` for a text that is no number, date or true or false, `invalidValue` when a schema gives no message, `editRefused` when a listener of `onCellEdit` cancels, and `editRowGone` when the row left the table while the value was checked ([messages](./reference-messages.md)).

## Examples

### Inventory

An inventory where only the items in use can be counted: `editable` on the columns is a function of the row, so a retired item keeps its numbers, and the value of the stock follows each edit.

<Example name="cell-editing/inventory" caption="Double-press the count of Desk lamp, type 12 and press Enter: the stock value under the table grows. Double-press the count of the retired Fax machine: no editor opens." />

### Team profiles

A team list where each person edits their own row only, with a check of the email.

<Example name="cell-editing/profile" caption="Double-press Kofi's email, type kofi@ and press Enter: the editor stays open with the reason. Type kofi@mensah.dev and press Enter: it saves. The rows of the others cannot be edited." />

## Keyboard

| Key | On a cell that can be edited |
| --- | --- |
| Enter, F2 or a double press | Opens the editor with the value |
| A character | Opens the editor with that character |
| Enter in the editor | Saves, and focus goes back to the cell |
| Tab, Shift+Tab in the editor | Saves and goes to the next or the cell before |
| Escape in the editor | Closes it and puts the value back |
| A press elsewhere | Saves |

The arrows in the editor move the caret. Without an editor, Tab leaves the table; in the [entry mode](./entry-mode.md) it goes to the next cell that can be edited.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `editable` | Lets a person edit every cell. A column can say otherwise |
| `onCellEdit(edits, details)` | Runs when cells got new values. `details.cancel()` refuses them |

### Column keys

| Key | What it does |
| --- | --- |
| `editable` | `false`, or `(row) => boolean`, for the cells of the column |
| `parse(text, row)` | Makes the value from the text. A throw refuses it |
| `schema` | A Standard Schema that checks the value, also with a promise |
| `numberKeyboard` | Gives the field `inputmode="decimal"` |

### Methods

| Method | What it does |
| --- | --- |
| `editCell(rowId, columnId, value)` | Gives a cell a value with the check of its column, reason `imperative`. Throws when it is refused |
| `startEdit(rowId, columnId)` | Opens the editor of a cell in view |
| `cancelEdit()` | Closes the editor without a save |

### Attributes

- `data-editable` on a cell that can be edited, `data-editing` while its editor is open, `data-checking` while a check runs.
- The editor is `[data-slot='table-editor']`, with `aria-invalid` and `data-invalid` after a refusal. Its name is "Edit Price" (message `editCell`).
- The reason of a refusal is `[data-slot='table-edit-error']`, which the editor names with `aria-errormessage`.

### Names

- **Exports:** `applyEdits`, `cellValue`, `emptyValue`, and the types `TableEditDetails`, `TableEditReason`, `StandardSchemaV1`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Edit tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=edit).
