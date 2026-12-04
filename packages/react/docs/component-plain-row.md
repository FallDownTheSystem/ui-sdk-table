# TablePlainRow

Place an empty message or a footer in the grid without giving it a data-row id.

## Composition

Use a plain row in the body when there are no records to show, or inside the foot to hold totals. Add the cells yourself. Use a [data row](./component-row.md) instead when a row should reflect record selection, expansion or pinning.

Import `TablePlainRow` and its surrounding parts from `@ui-sdk-table/react`. See the [React guide](./react.md) for the complete setup.

```tsx
<TablePlainRow index={1}><TableCell value="empty" row={1} col={0}>No orders</TableCell></TablePlainRow>
```

## Inputs

`index: number` is the zero-based grid position. Set `footer?: boolean` for a footer; leave it unset for an ordinary message row. There is no required `value` or record id.

## Behavior and changes

The primitive supplies role `row` and sets `aria-rowindex` to `index + 1`. A footer gets `data-kind="footer"` and can stick to the bottom when the root has `stickyFooter`; a message row does not stick. There is no row-selection event or expandable state here.

## Try it

[Scroll a table with sticky headings and totals](https://ui-sdk-table.fdts.dev/docs/styling.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For props, callbacks and render functions, see the [React API reference](./api-react.md).
