# TableRoot

Connect rows and columns to one grid and supply the parts that render it.

## Composition

Start here. Put a head and a body inside the root; add a column group or foot if you render widths or totals. Give the root an accessible name with `aria-label` or `aria-labelledby`. A root with data but no children does not generate a single cell.

Import `TableRoot` and its surrounding parts from `@ui-sdk-table/solid`. See the [Solid guide](./solid.md) for the complete setup.

```tsx
<TableRoot aria-label="Orders" rows={orders} columns={columns}
  selection="multiple" selected={selected()} onSelectedChange={next => setSelected(next)}>
  <TableBody />
</TableRoot>
```

The generic root accepts `Order[]` and `ColumnDef<Order>[]`. Read the selected ids from the signal and accept changes through its setter.

## Inputs

`rows?: readonly Row[]` and `columns?: readonly ColumnDef<Row>[]` describe the data. Omit them for an empty model. A row needs a stable `id` or a `getRowId` function. The other parts use these ids, not the source array indices. Options such as `selection` and `editable` belong here, not on each row or cell.

## Behavior and changes

The root supplies the grid (or treegrid) role and row and column counts. It binds grid focus and tracks fill and pick drags that outlive a single cell. Keyboard navigation starts on the focused cell. Listen for state changes at the root: for example, selection is initially empty; `defaultSelected` sets a starting value, while `selected` is controlled by the owner.

## Try it

[Move between planets with the arrow keys](./table-components.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For props, callbacks and JSX children, see the [Solid API reference](./api-solid.md).
