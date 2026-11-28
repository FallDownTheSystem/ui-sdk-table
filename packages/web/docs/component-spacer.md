# TableSpacer

Reserve the height of rows that a windowed body has not mounted.

## Composition

Insert a spacer in the body wherever the row window leaves a gap. Keep the leading spacer in place even when its size is zero: it marks where the row list begins for scroll measurements.

Register the parts with `defineTableElements()` from `ui-sdk-table-web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-spacer value="gap-0" size="144"></ui-table-spacer>
```

## Inputs

`value: string` identifies the gap. Use `gap-0` for the first one: the row-window behavior binds its origin to that key. `size: number` is the gap height in pixels, not a count of rows or a grid index.

## Behavior and changes

Use `--table-spacer-size` in your CSS to give the gap its measured height. A zero-height gap gets `data-empty`; every spacer is `aria-hidden="true"`. It is not a data row, a focus target or a source of selection events. `rowWindow` is off by default on the root.

## Try it

[Jump to row 5,000 in the row window](./rows.md#the-row-window).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
