# TableEditor

Give the active edit a text field that participates in validation, save, cancel and grid focus.

## Composition

Render the editor inside its data cell only while that cell is editing. Use its sibling [error part](./component-edit-error.md) to display a refusal. The component part renders an input; for custom elements put a native `input` inside the editor tag.

Import `TableEditor` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<td uiTableCell #cell="uiTableCell" [value]="cellId" [row]="index" [col]="0">
  @if (cell.state().editing) {
    <input uiTableEditor [value]="cellId" />
  }
</td>
```

## Inputs

`value: string` is the editing cell’s identity from `cellKey(rowId, columnId)` in `@ui-sdk-table/core`. It is not the draft text. Let the behavior bind the input and initialize its contents. An eligible numeric field gets `inputmode="decimal"`, not `type="number"`.

## Behavior and changes

The editor handles `keydown` and `focusout`. Enter requests a save; Escape cancels. A pending check makes the field read-only and `aria-busy`; a refusal keeps it open with `aria-invalid` and a link to the error. Handle the root’s cell-edit report to apply accepted changes to your rows.

## Try it

[Edit a price and try a value the column refuses](./cell-editing.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
