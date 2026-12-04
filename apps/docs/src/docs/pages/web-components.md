# Web Components

Use the table primitive from plain HTML with custom elements, JavaScript properties and DOM events.

For exact imports, elements and DOM events, see the [Web Components API reference](./api-web-components.md).

## Run it without a framework

From the repository root, run `pnpm --filter @ui-sdk-table/web build`. Copy `packages/web/dist/table.js` beside an `index.html` containing the example below, serve that directory over HTTP, and open the page. No import map, framework, stylesheet or second script is required. For an HTML artifact, include `table.js` as a supporting file. The UI SDK browser script alone does **not** register these table elements.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>People</title>
<ui-table aria-label="People" selection="multiple">
  <ui-table-head>
    <ui-table-header-row value="heading" index="0">
      <ui-table-cell value="heading-name" header row="0" col="0">Name</ui-table-cell>
    </ui-table-header-row>
  </ui-table-head>
  <ui-table-body></ui-table-body>
</ui-table>
<p>Selected: <output>none</output></p>
<script type="module">
  import './table.js'

  const grid = document.querySelector('ui-table')
  const body = grid.querySelector('ui-table-body')
  grid.columns = [{ id: 'name', sortable: true }]
  grid.rows = [{ id: 'b', name: 'Bea' }, { id: 'a', name: 'Ada' }]

  function renderRows() {
    const rows = grid.api.rows().map(({ id, node }, index) => {
      const row = document.createElement('ui-table-row')
      row.value = id
      row.index = index + 1 // Grid row zero is the header.
      const cell = document.createElement('ui-table-cell')
      cell.value = JSON.stringify([id, 'name'])
      cell.row = row.index
      cell.col = 0
      cell.textContent = node.row.name
      row.append(cell)
      return row
    })
    body.replaceChildren(...rows)
  }
  renderRows()
  grid.addEventListener('sortchange', () => queueMicrotask(renderRows))
  grid.addEventListener('selectedchange', (event) => {
    document.querySelector('output').value = event.detail.value.join(', ') || 'none'
  })
</script>
</html>
```

Tab to **Name** and press Enter to sort. Press ArrowDown to move into the first data row and Space to select it. The header reports the sort direction; each selectable row reports its selection. Give each grid its own accessible name with `aria-label` or `aria-labelledby`.

The Pages deployment for this revision serves the same module at `https://ui-sdk-table.fdts.dev/table.js` once deployed. That URL follows the site release. Self-host the file from a particular build when the version must stay fixed.

## Use it with a bundler

In an app that resolves the workspace package, register the elements once in your client entry:

```ts
import { defineTableElements } from '@ui-sdk-table/web'

defineTableElements()
```

Use this **instead of** importing `./table.js`; the standalone module bundles the renderer and registers the tags itself. Neither form uses Vue. `defineTableElements()` is safe to call more than once and defines nothing on the server.

## Use the opt-in reference table

Choose `<ui-reference-table>` when you want a complete grid instead of writing each part yourself. This is the opinionated reference implementation, not the default API. It builds headers, data rows, groups, totals, detail rows, editor fields, row windows and sheet controls from the shared reference composition. The same primitive controls focus, ARIA and events.

For plain HTML, copy `packages/web/dist/table-reference.js` beside this page. Load that script **instead of** `table.js`:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Inventory</title>
<ui-reference-table aria-label="Inventory" editable></ui-reference-table>
<script type="module">
  import './table-reference.js'

  const grid = document.querySelector('ui-reference-table')
  grid.columns = [
    { id: 'item', header: 'Item', sortable: true, editable: true },
    { id: 'units', header: 'Units', aggregate: 'sum' },
  ]
  grid.rows = [{ id: 'p', item: 'Pens', units: 3 }, { id: 'c', item: 'Clips', units: 7 }]
  grid.addEventListener('celledit', ({ detail }) => {
    const edits = detail.value
    grid.rows = grid.rows.map(row => {
      const edit = edits.find(edit => edit.rowId === row.id && edit.columnId === 'item')
      return edit ? { ...row, item: edit.value } : row
    })
  })
</script>
</html>
```

For a bundled app, call `defineReferenceTable()` from `@ui-sdk-table/web/reference` instead. The root's `.api` exposes the table controller while connected. Supply `renderers` as a property for custom content. For example, `grid.renderers = { 'col-item': ({ text }) => text.toUpperCase() }` changes one column. A renderer can return text or a DOM node. Reuse the node if it holds focus or local state. Set `rowAttrs`, `cellAttrs`, and `sectionAttrs` to customize generated elements. For a custom editor, take focus and call its `save` or `cancel` callback. Use change events and controlled properties exactly as you would with `<ui-table>`.

## Bind data and state

- Assign `rows`, `columns`, callbacks such as `getRowId`, and structured options as **properties**, not JSON attributes. Each row needs an `id` or a `getRowId` function. Assign a new array when data changes.
- The root owns one table instance. Its connected `.api` exposes model reads (`rows`, `columns`, `headerRows`, `headerRowCount`, `text`) and actions such as `sortBy`, `setSearch` and `select`. These are the same rows and actions the primitive uses.
- Parts bind behavior and ARIA to the markup you supply. They do **not** generate rows or cell content. Use `value` for a stable part key, not the row's current position. Set `index`, `row` and `col` from the visible model, starting at zero and counting header rows. The example renders ordinary data rows under one header; if you enable filtering, paging, grouping or column changes, update the parts to match those views too. For editors place a native `input` inside `ui-table-editor`.
- A change callback becomes a lowercase DOM event: `onSortChange` is `sortchange`, `onSelectedChange` is `selectedchange`. Listen on the root; these events don't bubble. The proposed value, reason and source are in `event.detail`. Call `event.preventDefault()` synchronously to refuse a cancelable change. For uncontrolled state read the resulting model after the event, as the example does with `queueMicrotask`.
- For a starting selection set `grid.defaultSelected` before connection. To control it instead, set `grid.selected` and assign accepted `event.detail.value` values back to that property. The attribute `selection="multiple"` chooses the selection mode; it is not a list of selected rows.
