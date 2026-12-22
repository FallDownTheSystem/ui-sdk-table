# TableResizer

Adjust one column’s width with a drag or the keyboard and report the final width separately from the drag steps.

## Composition

Put the resizer at the edge of a resizable leaf header cell. Render it only where resizing is allowed by the root and column options. Style the handle’s hit area yourself; the headless part has no visible grip by default.

Import `TableResizer` and its surrounding parts from `@ui-sdk-table/react`. See the [React guide](./react.md) for the complete setup.

```tsx
<TableHeaderCell header value="head:price" row={0} col={0}>
  Price <TableResizer value="price" />
</TableHeaderCell>
```

## Inputs

`value: string` is the column id, not a pixel width. The root’s `columnWidths` and the column definition supply the width; minimum and maximum widths constrain it. Inspect `data-column` on the handle and `data-dragging` during a drag.

## Behavior and changes

The part is a focusable vertical separator with an accessible name and current width. Drag with the primary pointer or focus the handle and press Left or Right; Shift takes a larger step. The handle keeps those arrow keys out of grid navigation. The root reports width changes during the gesture (`onColumnWidthsChange`) and reports its end separately (`onColumnWidthsCommit`), including after a keyboard step. In Angular, listen for `(columnWidthsChange)` and `(columnWidthsCommit)`. On the custom element, listen for `columnwidthschange` and `columnwidthscommit` instead.

## Try it

[Drag a header edge, then move or pin its column](https://ui-sdk-table.fdts.dev/docs/column-definitions.md#width-order-and-pins).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For props, callbacks and render functions, see the [React API reference](./api-react.md).
