# TableHeaderCell

Render a heading that participates in grid focus, sorting and column operations.

## Composition

Place a header cell inside a header row. It uses the same primitive slot as a [data cell](./component-cell.md). The component adapters render a `th`, and in Angular you write it with `uiTableHeaderCell`; the custom element uses the `header` property on the ordinary cell tag. Put the column label here, and a [resizer](./component-resizer.md) if this leaf column can resize.

Import `TableHeaderCell` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<th uiTableHeaderCell value="head:price" header [row]="0" [col]="0">Price</th>
```

## Inputs

`value: string` identifies the part; key a heading by column id, never by visual position. `row: number` and `col: number` locate its first grid position (both start at zero). Set `header` to give the cell the `columnheader` role: choosing a `th` alone does not set that role. Optional numeric `colspan` and `rowspan` default to one. With `columnWindow`, pass the `span` of the plan too: the columns of the markup that a header group covers. For a row-header column in the body, omit `header`.

## Behavior and changes

Focus a sortable leaf heading and press Enter: the root requests a sort change, and `aria-sort` reflects the applied sort. The cell binds column reordering and pinning for a leaf, and Alt with a horizontal arrow resizes a resizable column. For pointer sorting, supply a control that calls `toggleSort`; the cell does not turn every click into a sort.

## Try it

[Drag a header edge, then move or pin its column](https://ui-sdk-table.fdts.dev/docs/column-definitions.md#width-order-and-pins).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
