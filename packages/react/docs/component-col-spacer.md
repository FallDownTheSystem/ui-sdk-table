# TableColSpacer

Reserve the width of columns that the column window has not mounted.

## Composition

With `columnWindow`, render the `colgroup` from the `cols` of the plan: a [column part](./component-col.md) for each column in the page, and this part for each run of columns that is not. Each row has a [cell spacer](./component-cell-spacer.md) at the same place.

Import `TableColSpacer` and its surrounding parts from `@ui-sdk-table/react`. See the [React guide](./react.md) for the complete setup.

```tsx
<colgroup><TableColSpacer value="gap-1" size={gapWidth} /></colgroup>
```

## Inputs

`value: string` identifies the gap, such as `gap-1`. `size: number` is the width of the columns it stands for, in pixels, not a count of columns.

## Behavior and changes

The part exposes `size` as `--table-column-width`, as a column part does, so `[data-slot="table-col-spacer"] { inline-size: var(--table-column-width); }` gives it its width. A gap of no width gets `data-empty`. It has no keyboard or pointer handlers. `columnWindow` is off by default on the root.

## Try it

[Scroll 104 weeks of sales sideways](./row-window.md#a-window-over-the-columns).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For props, callbacks and render functions, see the [React API reference](./api-react.md).
