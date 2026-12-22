# TableCol

Apply the model’s width to a column without rendering another header or data cell.

## Composition

In a native table put one column part per visible leaf in a `colgroup` before the head, in display order. Its key follows the column when it moves. The part is not a `ColumnDef`: define the column and its width on the root first.

Import `TableCol` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<colgroup><col uiTableCol value="price" /></colgroup>
```

## Inputs

`value: string` is the column id from the definitions. There is no width prop on this part. If the model has a width, the part exposes it as `--table-column-width` in pixels; otherwise it leaves the variable unset.

## Behavior and changes

Use `[data-slot="table-col"] { width: var(--table-column-width); }` in a native table. A resize updates this column’s width; `data-column` identifies it and `data-pinned` identifies its pinned edge, if any. The part has no keyboard or pointer handlers. Put the interactive [resizer](./component-resizer.md) in the header cell instead.

## Try it

[Drag a header edge, then move or pin its column](https://ui-sdk-table.fdts.dev/docs/column-definitions.md#width-order-and-pins).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
