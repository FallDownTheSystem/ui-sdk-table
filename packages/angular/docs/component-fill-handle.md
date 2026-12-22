# TableFillHandle

Let a person drag from the corner of a selected range to fill neighbouring cells.

## Composition

Inside the one cell whose `fillHandle` state is true, add the handle beside the displayed value. Give `[data-slot="table-fill-handle"]` a visible size and position in your stylesheet. Do not put a handle in every editable cell.

Import `TableFillHandle` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
@if (cell.state().fillHandle) {
  <span uiTableFillHandle></span>
}
```

## Inputs

No table-specific props or cell id. The source is the current selection. Configure `fillHandle` on the root: `true`, `false`, `'vertical'` or `'horizontal'`. The `sheet` preset turns it on unless explicitly disabled.

## Behavior and changes

A pointer press starts the fill, and the root tracks the drag even if the row window removes the original cell. The handle is hidden from assistive technology and adds no tab stop. Fill keys or `fillCells` provide alternatives. A successful multi-cell fill is one edit report and one history step when history is enabled; a refusal changes none of the cells.

## Try it

[Drag the square to extend a series](./fill-handle.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
