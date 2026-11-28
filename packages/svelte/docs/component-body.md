# TableBody

Render the rows of the current view so the text on screen stays aligned with grid focus after sorting or filtering.

## Composition

Place the body between the head and the optional foot. Render a [row](./component-row.md) for each ordinary entry in the displayed model; branch for groups or detail rows if you enable them. An empty message belongs in a plain row instead.

Import `TableBody` and its surrounding parts from `ui-sdk-table-svelte`. See the [Svelte guide](./svelte.md) for the complete setup.

```svelte
<script lang="ts">
  import { TableBody, TableRow } from 'ui-sdk-table-svelte'
  const OrderBody = TableBody<Order>
</script>
<OrderBody>
  {#snippet children({ rows, headerRowCount })}
    {#each rows as flat, i (flat.id)}
      <TableRow value={flat.id} index={headerRowCount + i} />
    {/each}
  {/snippet}
</OrderBody>
```

## Inputs

No table-specific props. Body part state supplies `rows` (the flattened display entries) and `headerRowCount: number`. A data entry has `node.kind === 'row'` and carries the original object at `node.row`. Start body coordinates at `headerRowCount`, not at zero. A child renderer needs its own row type; it cannot infer that type from an ancestor.

## Behavior and changes

The body binds pinning, sticky positioning and the row window. It has no selection or sort event of its own: the root changes the model, then you render the new order. When building a windowed body, use the window segments and [spacers](./component-spacer.md), not a loop over every source row.

## Try it

[Jump to row 5,000 in the row window](./rows.md#the-row-window).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For props, bindings and snippets, see the [Svelte API reference](./api-svelte.md).
