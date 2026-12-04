# TableColSpacer

Reserve the width of columns that the column window has not mounted.

## Composition

With `columnWindow`, render the `colgroup` from the `cols` of the plan: a [column part](./component-col.md) for each column in the page, and this part for each run of columns that is not. Each row has a [cell spacer](./component-cell-spacer.md) at the same place.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-col-spacer value="gap-1" size="3300"></ui-table-col-spacer>
```

## Inputs

`value: string` identifies the gap, such as `gap-1`. `size: number` is the width of the columns it stands for, in pixels, not a count of columns.

## Behavior and changes

The part exposes `size` as `--table-column-width`, as a column part does, so `[data-slot="table-col-spacer"] { inline-size: var(--table-column-width); }` gives it its width. A gap of no width gets `data-empty`. It has no keyboard or pointer handlers. `columnWindow` is off by default on the root.

## Try it

[Scroll 104 weeks of sales sideways](./row-window.md#a-window-over-the-columns).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
