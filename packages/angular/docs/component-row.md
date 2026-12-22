# TableRow

Keep a visible row attached to the same record when the model changes order.

## Composition

Render a row inside the body, then add one cell per visible column for an ordinary data row. Use a [plain row](./component-plain-row.md) for a footer or empty message; neither represents a record.

Import `TableRow` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<tr uiTableRow [value]="flat.id" [index]="index">
  <td uiTableCell [value]="cellId" [row]="index" [col]="0">{{ text }}</td>
</tr>
```

## Inputs

`value: string` is the displayed entry’s stable id, not a DOM `id`. `index: number` is its current zero-based grid position, including header rows. When a row moves, keep `value` and update `index`. Row part state exposes `selected`, `expanded`, `expandable` and the zero-based `level`.

## Behavior and changes

The row exposes `aria-rowindex`, selection and expansion where applicable, and tree position for tree rows. It binds row measurement and sticky positioning for pinned rows. To select with the keyboard, focus a cell and press Space with selection enabled. The cell handles the key and the root reports the new ids; there is no row-level selection callback.

## Try it

[Select rows and inspect the selected ids](./row-selection.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
