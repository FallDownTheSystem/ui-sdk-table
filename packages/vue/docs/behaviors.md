# Behaviors

Find the interaction or row calculation you want your table to perform.

## Cell interactions

| Behavior | What it does | Try it |
| --- | --- | --- |
| Grid focus | Arrow keys move between cells; Tab leaves the grid. | [Selection and keyboard](./selection-and-keyboard.md) |
| Cell range | Extend a rectangular selection with Shift or a pointer. | [Range, copy and paste](./range-copy-and-paste.md) |
| Cell editing | Start, save or cancel an editor without losing your position. | [Editing](./cell-editing.md) |
| Cell writes | Apply changes to cells under the same parsing and validation rules. | [Sheet options](./sheet-options.md) |
| Fill handle | Extend a selection to copy values or continue a series. | [Fill](./fill.md) |
| Formula reference picking | Select a cell or range while composing a formula. | [Formula writer](./formula-writer.md) |
| History | Undo or redo an accepted edit. | [History](./history.md) |

## Row and column layout

| Behavior | What it does | Try it |
| --- | --- | --- |
| Column resize | Drag an edge or use the keyboard to change a width. | [Columns](./column-definitions.md) |
| Column reorder | Move a column without changing its identity. | [Columns](./column-definitions.md) |
| Column pinning | Keep a column at the start or end of the table. | [Styling](./styling.md) |
| Sticky rows | Keep headers, footers or pinned rows in view. | [Rows](./rows.md) |
| Row window | Render the visible portion of a long dataset. | [Rows](./rows.md) |

## Built-in row logic

Sorting, filtering, grouping and paging work on your data before the cells render. A search keeps the order produced by sorting. Groups can calculate totals, and server mode can leave a stage to your server. Start with [sort, filter and search](./sort-filter-and-search.md), [groups and totals](./groups-and-totals.md) or [pages and server mode](./pages-and-server-mode.md).

## Behaviors and agent actions

A behavior implements an interaction. An action is an operation an agent can request on a running table. For example, a pointer drag selects a range; `selectCells` sets that range directly, and `copyCells` reads it. See [Agents](./agents.md) to try an action and [the controller reference](./reference-controller.md) for the API.
