# TableCell

Make one displayed value a focusable grid cell without writing navigation or selection handlers.

## Composition

Put the cell in a row and supply its text or control as content. The coordinates connect it to the model; passing a number as `value` would not render that number. Render the [editor](./component-editor.md) in place of the value when the cell enters edit mode.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-cell value="order-7:price" row="1" col="0">12</ui-table-cell>
```

## Inputs

`value: string` is a stable part key. `row: number` and `col: number` are zero-based grid positions, including header rows. Optional numeric `colspan` and `rowspan` describe a rectangle from that first position and otherwise act as one. With `columnWindow`, pass the `span` of the plan too: the element spans the columns of the markup, and `colspan` becomes `aria-colspan`. Leave `header` unset for a data cell. Cell part state includes `editing`, `checking`, `error` and `fillHandle`.

## Behavior and changes

The primitive gives the active cell `tabindex="0"` and handles focus, arrow keys and pointer presses. With the corresponding options on, it also handles range selection, clipboard events and starting an edit. Try F2 on an editable cell; an accepted save reports edits at the root rather than mutating the record. Native controls inside a cell keep their own input and clipboard behavior.

## Try it

[Move between planets with the arrow keys](./table-components.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
