# TableCellSpacer

Stand in for the cells of a row in columns that the column window has not mounted.

## Composition

With `columnWindow`, render the `parts` of each row of the plan: its cells, and this part in each gap. Keep the first spacer of the last header row in place even when its size is zero: it marks where the columns that scroll start.

Import `TableCellSpacer` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<td uiTableCellSpacer value="gap-0" [size]="0"></td>
```

## Inputs

`value: string` is unique in the table; the plan gives `gap-0` to the first spacer of the last header row, and the column window binds its origin to that value. `size: number` is the width of the columns it stands for, in pixels.

## Behavior and changes

The part is `aria-hidden="true"` and writes `size` as `--table-spacer-size`; a gap of no width gets `data-empty`. Give it no padding, so it adds no width to its column. It is not a grid cell, a focus target or a place for a drag: a press or a drag over it finds no cell.

## Try it

[Scroll 104 weeks of sales sideways](./row-window.md#a-window-over-the-columns).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
