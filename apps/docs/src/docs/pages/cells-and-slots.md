# Cells and slots

Put your own content in a header, a cell, a footer or the empty table, and give rows and cells your own attributes.

When composing the parts yourself, put your content inside the cell part. The [reference implementation](./reference-implementation.md) also lets you replace content by name. For example, `col-state` replaces only the cells of the `state` column; all other data cells still show their formatted text.

<!-- framework:vue -->
Use a named slot such as `#col-state="{ row }"` on the reference `Table`.
<!-- /framework -->

<!-- framework:react -->
Pass render functions in the reference `Table`’s `slots` prop, for example `slots={{ 'col-state': ({ text }) => <mark>{text}</mark> }}`.
<!-- /framework -->

<!-- framework:solid -->
Pass JSX functions in the reference `Table`’s `slots` prop, for example `slots={{ 'col-state': ({ text }) => <mark>{text}</mark> }}`.
<!-- /framework -->

<!-- framework:svelte -->
Define a snippet for the badge and pass it in the reference `Table`’s `snippets` prop, keyed by `'col-state'`.
<!-- /framework -->

<!-- framework:angular -->
Put a template in the reference `Table`, for example `<ng-template uiTableSlot="col-state" let-cell><mark>{{ cell.text }}</mark></ng-template>`. `let-cell` holds what the last column of the list below names.
<!-- /framework -->

<!-- framework:web-components -->
Set `table.renderers` on the reference element. A `'col-state'` renderer can return a `mark` element whose `textContent` is the cell’s `text`.
<!-- /framework -->

<Example name="cells-and-slots/slots" caption="The State column shows a badge from its own slot. The Hours header has its own text, and the footer shows the sum under it." />

## The slots

| Content name | Fills | Gets |
| --- | --- | --- |
| `cell`, `col-{column id}` | A body cell | `row`, `node`, `column`, `value`, `text`, `format`, `selected`, `expanded`, `expandable`, `level`, `pinned`, `toggleSelected`, `toggleExpanded`, `formula` |
| `header`, `header-{column id}` | A header cell | `column`, `label`, `leaf`, `sort`, `sortIndex`, `toggleSort`, `pin`, `selectColumn`, `formula` |
| `foot`, `foot-{column id}` | A footer cell | `column`, `value`, `text`, `totals`, `aggregate`, `setAggregate` |
| `group` | The label cell of a group row | See [Groups and totals](./groups-and-totals.md) |
| `group-total`, `group-total-{column id}` | A cell of a group row under a column | See [Groups and totals](./groups-and-totals.md) |
| `detail` | The detail row of a row | `row`, `node`, `toggleExpanded` |
| `editor`, `edit-{column id}` | The editor of a cell | See [Editing](./cell-editing.md) |
| `empty` | The body, when no row passes the filters | Nothing |
| `loading` | The body, while `loading` is set and the table has no rows | Nothing |

A column-specific name wins over the general name: `col-state` wins over `cell`.

- `text` is the value with the format of the cell, else of its column. Show `text` unless the cell needs more.
- `row` is your own row object. `node` is the place of the row in the table: its `id`, its `depth` and its `parentId`.
- A header slot of a sortable column replaces the sort button too. Call `toggleSort(event)` from your own button, and pass the event: the table reads the Shift key from it.

## Attributes of rows and cells

`rowAttrs`, `cellAttrs` and `sectionAttrs` give attributes to the elements that the table renders, such as a class or a `data-*` attribute of your own.

- `rowAttrs(context)` gets the kind of the row: `header`, `letters`, `row`, `group`, `detail`, `foot` or `empty`, with the row or the group.
- `cellAttrs(context)` gets the kind of the cell: `header`, `letter`, `cell`, `group`, `group-total`, `detail`, `foot` or `empty`, with the column and the row.
- `sectionAttrs` is an object with `head`, `body` and `foot`.

The table spreads these first and its own attributes after them. A caller cannot replace a part prop (`value`, `index`, `row`, `col`, `colspan`), a role, a `tabindex` or a state attribute of the table (`aria-*` and the `data-*` attributes of the table). Such a name in the answer is left out.

The table calls `rowAttrs` when it renders its rows, not for a new selection or a new active cell. Show such state with the attributes of the table, such as `aria-selected`. Pass the same function while its answers stay the same: a new function renders every row again.

<!-- framework:vue -->
A scoped style of your component does not reach the elements that the table renders. Use `:deep()`, or a style that is not scoped.
<!-- /framework -->

## Names

- **Attribute types:** `RowAttrsContext`, `CellAttrsContext`, `PartAttrs`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [More tiles of the sink](../sink?only=more).
