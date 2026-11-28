# TableBody

Render the rows of the current view so the text on screen stays aligned with grid focus after sorting or filtering.

## Composition

Place the body between the head and the optional foot. Render a [row](./component-row.md) for each ordinary entry in the displayed model; branch for groups or detail rows if you enable them. An empty message belongs in a plain row instead.

Register the parts with `defineTableElements()` from `ui-sdk-table-web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-body></ui-table-body>
<script type="module">
  const grid = document.querySelector('ui-table')
  const body = grid.querySelector('ui-table-body')
  const start = grid.api.headerRowCount()
  body.replaceChildren(...grid.api.rows().map((flat, i) => {
    const row = document.createElement('ui-table-row')
    row.value = flat.id
    row.index = start + i
    return row
  }))
</script>
```

## Inputs

No table-specific props. Body part state supplies `rows` (the flattened display entries) and `headerRowCount: number`. A data entry has `node.kind === 'row'` and carries the original object at `node.row`. Start body coordinates at `headerRowCount`, not at zero. A child renderer needs its own row type; it cannot infer that type from an ancestor.

## Behavior and changes

The body binds pinning, sticky positioning and the row window. It has no selection or sort event of its own: the root changes the model, then you render the new order. When building a windowed body, use the window segments and [spacers](./component-spacer.md), not a loop over every source row.

## Try it

[Jump to row 5,000 in the row window](./rows.md#the-row-window).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
