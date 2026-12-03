# All behaviors

Every interaction the table performs, by topic, with a page for each.

Each page opens with a working table built on the behavior, explains one need at a time with a demo to try, and ends with its keys and API. Sorting, filtering, grouping and paging are calculations on your rows rather than interactions: see [Sort, filter and search](./sort-filter-and-search.md), [Groups and totals](./groups-and-totals.md) and [Pages and server mode](./pages-and-server-mode.md).

## Focus and keys

| Behavior | What it does |
| --- | --- |
| [Grid focus](./grid-focus.md) | Gives the table one tab stop and moves between cells with the arrow keys. |

## Selection

| Behavior | What it does |
| --- | --- |
| [Row selection](./row-selection.md) | Selects one row or many, with a checkbox, Space or code. |
| [Cell range](./cell-range.md) | Selects a block of cells with a drag or Shift and the arrows, and sums it. |

## Editing

| Behavior | What it does |
| --- | --- |
| [Editing](./cell-editing.md) | Opens an editor on a cell, checks the value and reports the edit. |
| [Entry mode](./entry-mode.md) | Turns the table into a form: one press edits, Tab goes to the next cell, Save or Cancel. |
| [Copy and paste](./copy-and-paste.md) | Copies, cuts and pastes a range as text that spreadsheets understand. |
| [Fill handle](./fill-handle.md) | Drags the corner of a range to repeat values or continue a series. |
| [Undo and redo](./undo-and-redo.md) | Takes accepted edits back and brings them again. |

## Columns

| Behavior | What it does |
| --- | --- |
| [Column resize](./column-resize.md) | Changes the width of a column with a drag or the keyboard. |
| [Column reorder](./column-reorder.md) | Moves a column with a drag or the keyboard, keeping its identity. |
| [Column pinning](./column-pinning.md) | Keeps a column at the start or the end while the table scrolls sideways. |

## Rows

| Behavior | What it does |
| --- | --- |
| [Row window](./row-window.md) | Renders only the rows in view, for many thousand rows. |
| [Tree rows](./tree-rows.md) | Nests child rows under a row that opens and closes. |
| [Detail rows](./detail-rows.md) | Opens one wide row of detail under a row. |
| [Pinned and sticky rows](./pinned-rows.md) | Keeps rows, the header and the footer at an edge while the rows scroll. |

## Behaviors and agent actions

A behavior implements an interaction. An action is an operation an agent can request on a running table. For example, a pointer drag selects a range; `selectCells` sets that range directly, and `copyCells` reads it. See [Agents](./agents.md) to try an action and [the controller reference](./reference-controller.md) for the API.
