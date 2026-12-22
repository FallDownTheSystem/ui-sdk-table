# TableResizer

Adjust one column’s width with a drag or the keyboard and report the final width separately from the drag steps.

## Composition

Put the resizer at the edge of a resizable leaf header cell. Render it only where resizing is allowed by the root and column options. Style the handle’s hit area yourself; the headless part has no visible grip by default.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-cell header value="head:price" row="0" col="0">
  Price <ui-table-resizer value="price"></ui-table-resizer>
</ui-table-cell>
```

## Inputs

`value: string` is the column id, not a pixel width. The root’s `columnWidths` and the column definition supply the width; minimum and maximum widths constrain it. Inspect `data-column` on the handle and `data-dragging` during a drag.

## Behavior and changes

The part is a focusable vertical separator with an accessible name and current width. Drag with the primary pointer or focus the handle and press Left or Right; Shift takes a larger step. The handle keeps those arrow keys out of grid navigation. The root reports width changes during the gesture (`onColumnWidthsChange`) and reports its end separately (`onColumnWidthsCommit`), including after a keyboard step. In Angular, listen for `(columnWidthsChange)` and `(columnWidthsCommit)`. On the custom element, listen for `columnwidthschange` and `columnwidthscommit` instead.

## Try it

[Drag a header edge, then move or pin its column](https://ui-sdk-table.fdts.dev/docs/column-definitions.md#width-order-and-pins).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
