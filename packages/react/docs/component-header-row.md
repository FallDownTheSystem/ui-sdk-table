# TableHeaderRow

Give a level of column headings its grid position and its own sticky-row identity.

## Composition

Nest this row in the head and place [header cells](./component-header-cell.md) inside it. For a grouped header, render one row per level. A row of column letters, when enabled, comes before all other headings.

Import `TableHeaderRow` and its surrounding parts from `@ui-sdk-table/react`. See the [React guide](./react.md) for the complete setup.

```tsx
<TableHeaderRow value="head" index={0}>
  <TableHeaderCell value="head:price" header row={0} col={0}>Price</TableHeaderCell>
</TableHeaderRow>
```

## Inputs

`index: number` is the zero-based grid row. `value?: string` is the part key: give every header row a distinct, stable value even though the type permits omitting it. Otherwise multiple header rows share a part and only the last can stick.

## Behavior and changes

The primitive supplies role `row` and `aria-rowindex` equal to `index + 1`. With `stickyHeader` on the root it measures this row and marks it `data-sticky="top"`; without it the row scrolls normally. There is no row selection, change callback or key handler on a header row.

## Try it

[Scroll a table with sticky headings and totals](https://ui-sdk-table.fdts.dev/docs/styling.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For props, callbacks and render functions, see the [React API reference](./api-react.md).
