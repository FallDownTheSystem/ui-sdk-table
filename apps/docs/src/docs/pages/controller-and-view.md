# Controller and view

Change the table from a control beside it, and read what it shows now.

A toolbar, a search field, a filter control and the pages of a table live outside the table. They act through a controller and read a view. The same controller is what an agent calls.

<Example name="controller-and-view/outside" caption="Press Most delayed first, then Only delayed. The line above the table reads the view: how many flights pass and the sort. Every flight brings the rows back." />

## The controller

<!-- framework:react -->
Import `createTableController` from `@ui-sdk-table/react`. Keep the controller across renders (`const [controller] = useState(createTableController)`) and pass it as `controller`.
<!-- /framework -->

<!-- framework:svelte -->
Import `createTableController` from `@ui-sdk-table/svelte`. Create the controller in the component’s script and pass it to the table as `{controller}`.
<!-- /framework -->

<!-- framework:solid -->
Import `createTableController` from `@ui-sdk-table/solid`. Create the controller in the component and pass it as `controller={controller}`.
<!-- /framework -->

<!-- framework:vue -->
Import `createTableController` from `@ui-sdk-table/vue`. Create the controller in setup and pass it as `:controller="controller"`.
<!-- /framework -->

<!-- framework:angular -->
Import `createTableController` from `@ui-sdk-table/angular`. Create the controller in a field of the component and pass it as `[controller]="controller"`.
<!-- /framework -->

<!-- framework:web-components -->
Read `table.api` after the element is connected. There’s no separate controller to create or pass to the element.
<!-- /framework -->

Use these methods to build controls:

- **Sort and filter:** `sortBy`, `toggleSort`, `setSearch`, `inputSearch`, `flushSearch`, `setColumnFilter`, `clearFilters`, `clearColumnFilters`.
- **Groups and pages:** `setGroupBy`, `setPage`, `setPageSize`, `nextPage`, `previousPage`, `firstPage`, `lastPage`.
- **Rows:** `expand`, `collapse`, `toggleExpanded`, `expandAll`, `collapseAll`, `select`, `toggleSelected`, `selectAll`, `selectRows`, `deselectRows`, `clearSelection`, `pinRow`, `scrollToRow`.
- **Columns:** `setColumnVisibility`, `toggleColumnVisibility`, `showAllColumns`, `hideAllColumns`, `moveColumn`, `setColumnOrder`, `setColumnWidth`, `pinColumn`, the `reset…` methods, `setColumnAggregate`.
- **Cells:** `editCell`, `startEdit`, `cancelEdit`, `selectCells`, `copyCells`, `pasteCells` and the methods of the data sheet.
- **Reads:** `getView`, `getFacets`, `getTotals`, `getSelectionSummary`, `exportData`, `subscribe`.

A method that gets a wrong argument throws a message that lists the valid values, such as `No column "age" to sort by. Columns: name, score.`

A controller of `createTableController` takes a `subscribe` before the table mounts. The listener runs with no key (`[]`) when a table attaches and again when it detaches, and with the changed keys after each change in between. If you mount a replacement table with the same controller, the listener follows it.

## The view

Call `getView()` for the current state. On a controller it is `undefined` while no table is attached, also after the table unmounts. To keep a control in sync, read it in a `subscribe` listener and allow for `undefined`. Call the returned function when the control is removed.

| Field | What it holds |
| --- | --- |
| `sort`, `filter`, `groupBy`, `expanded`, `selected` | The state |
| `search`, `searchPending` | The text of a search field, and whether it waits for a pause |
| `page`, `pageSize`, `pageCount`, `rowCount`, `pageUnit`, `lastPageKnown` | The pages |
| `dataRowCount` | How many data rows pass the filters, child rows too |
| `columns`, `visibleColumns` | Every column that holds cells, and the columns in view in their order |
| `selectable` | The ids of the rows that `selectAll` selects |
| `hasExpandable`, `hasExpanded` | Whether something can open, and whether something is open |
| `loading` | The `loading` prop |
| `activeCell`, `cellSelection`, `canUndo`, `canRedo` | For a sheet |

The listener receives the keys that changed when state, rows or columns change. Use it to refresh other reads too, such as `getFacets(id)` for a filter control.

An option that changes which rows show reaches the listener as `revision` (the list is in [Follow changes](./table-layout.md#follow-changes)). Another option does not: the owner changed it and knows. Some of those change what the reads give: `selection` and `canSelect` the `selectable` of the view, `totals` what `getTotals` gives, `facets` what `getFacets` gives, and `history`, `sheet` and `cellSelection` the `canUndo`, `canRedo` and `cellSelection` of the view. After you change one of these, read again yourself.

<!-- framework:vue -->
`useTableView(controller)` returns a ref that starts as `undefined` and follows the mounted table. For derived data such as facets, read that ref inside a `computed` before calling `controller.getFacets(id)`.
<!-- /framework -->

## Names

<!-- framework:vue -->
- **Vue:** `createTableController`, `useTableView`, `useTableSearch`, `useSelectionSummary`.
<!-- /framework -->
- **Types:** `PageUnit`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [More tiles of the sink](../sink?only=more).
