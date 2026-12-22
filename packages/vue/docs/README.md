# @ui-sdk-table/vue docs

The docs of ui-sdk-table for Vue, as Markdown. Every page here is generated from the same source as the docs site, for the commit this package came from.

Start with [llms.txt](./llms.txt): what the library is and the conventions every page shares, then an index of every page, in one file for an agent's context. Each page below has the rest.

## Get started

- [Introduction](./introduction.md): Choose your framework, give your coding agent a setup prompt, and build your first table.
- [Installation](./installation.md): Choose the table package for your framework.
- [First table](./first-table.md): Put a table on a page and give it looks.

## Frameworks

- [React](./react.md): Compose a native table in JSX and let the table primitive handle grid focus, selection and ARIA.
- [Vue](./vue.md): Compose your app’s table from native Vue parts, with slots for its content and bindings for its state.
- [Svelte](./svelte.md): Use Svelte snippets to render the table's sorted rows and bind the selected ids to your app.
- [Solid](./solid.md): Render the table’s sorted row model with a keyed `For` and control selection with a Solid signal.
- [Angular](./angular.md): Put the parts of the table on your own elements as directives, render the visible rows with `@for`, and bind the selected ids to a signal.
- [Web Components](./web-components.md): Use the table primitive from plain HTML with custom elements, JavaScript properties and DOM events.

## Guides

- [Guides](./guides.md): Choose a guide by what you want someone to do with the table.
- [Column definitions](./column-definitions.md): Say what each column shows, how its value becomes text, and how a person can change its place and width.
- [Cells and slots](./cells-and-slots.md): Put your own content in a header, a cell, a footer or the empty table, and give rows and cells your own attributes.
- [A styled table for an app](./styled-table.md): Build the table component of your design system on the headless table: the order of the work, and for each control what the library gives and what your app writes.
- [Styling](./styling.md): Give the table the looks of your app with CSS that reads its parts and its state.
- [State and events](./state-and-events.md): Start a state where you want it, hold it in your app, and hear each change with its reason.
- [Controller and view](./controller-and-view.md): Change the table from a control beside it, and read what it shows now.
- [Sort, filter and search](./sort-filter-and-search.md): Sort by one or more columns, filter each column, and search every column with a pause in the typing.
- [Groups and totals](./groups-and-totals.md): Group the rows by the values of a column, and show a total of a column under it, for each group and for the table.
- [Pages and server mode](./pages-and-server-mode.md): Show the rows a page at a time, and take the rows, the pages, the sort and the filters from a server.
- [Export](./export.md): Write the rows of the table to a CSV or an Excel file, with the text that the screen shows.
- [Versions and stability](./versioning.md): Know what a new version of the table can change before you upgrade.

## Data sheet

- [The sheet options](./sheet-options.md): Turn a table into a data sheet: cells that a person types into, ranges, undo and a fill handle.
- [Formats](./formats.md): Let a person make cells bold, give them a colour, or show a number as a percentage, and save that with the document.
- [Row numbers and letters](./row-numbers-and-letters.md): Give a sheet a column of row numbers and a row of column letters, where a person selects whole rows and columns.
- [Formulas](./sheet-formulas.md): Compute values with formulas as in a spreadsheet: a computed column, or a formula in one cell.
- [A formula writer](./formula-writer.md): Build a field that helps a person write a formula: suggestions of functions, a hint for the argument at the caret, references picked with the pointer or the arrow keys, and the cells of each reference in colour.
- [An Excel file with formulas](./excel-formulas.md): Download a sheet as an Excel file whose cells keep their formulas, where Excel computes them the same way.

## Agents

- [Agents](./agents.md): Let an agent find a table on the page, read it and act on it, with the same actions that a person has.
- [WebMCP](./webmcp.md): Let a coding agent in your terminal, such as Claude Code or Codex, read and use a table that is open in your browser.
- [Skills](./skills.md): Use the `ui-sdk-table` skill to help a coding agent build and test an interactive table in React, Vue, Svelte, Solid, Angular or Web Components.

## Components

- [Table components](./table-components.md): Compose a table from native parts. Start with the root, add the header and body, then choose the interactive parts you need.
- [TableRoot](./component-root.md): Connect rows and columns to one grid and supply the parts that render it.
- [TableHead](./component-head.md): Group the header rows so their cells can share the pinned-column offsets and sticky-row measurements.
- [TableHeaderRow](./component-header-row.md): Give a level of column headings its grid position and its own sticky-row identity.
- [TableHeaderCell](./component-header-cell.md): Render a heading that participates in grid focus, sorting and column operations.
- [TableBody](./component-body.md): Render the rows of the current view so the text on screen stays aligned with grid focus after sorting or filtering.
- [TableRow](./component-row.md): Keep a visible row attached to the same record when the model changes order.
- [TableCell](./component-cell.md): Make one displayed value a focusable grid cell without writing navigation or selection handlers.
- [TableFoot](./component-foot.md): Group the footer rows without turning a total into a selectable data record.
- [TableCol](./component-col.md): Apply the model’s width to a column without rendering another header or data cell.
- [TablePlainRow](./component-plain-row.md): Place an empty message or a footer in the grid without giving it a data-row id.
- [TableSpacer](./component-spacer.md): Reserve the height of rows that a windowed body has not mounted.
- [TableColSpacer](./component-col-spacer.md): Reserve the width of columns that the column window has not mounted.
- [TableCellSpacer](./component-cell-spacer.md): Stand in for the cells of a row in columns that the column window has not mounted.
- [TableEditor](./component-editor.md): Give the active edit a text field that participates in validation, save, cancel and grid focus.
- [TableEditError](./component-edit-error.md): Show the validation message where the open editor can name it as its error.
- [TableFillHandle](./component-fill-handle.md): Let a person drag from the corner of a selected range to fill neighbouring cells.
- [TableResizer](./component-resizer.md): Adjust one column’s width with a drag or the keyboard and report the final width separately from the drag steps.
- [Reference implementation](./reference-implementation.md): Use the complete table to study how the parts work together, not as the default component for your app.

## Behaviors

- [All behaviors](./behaviors.md): Every interaction the table performs, by topic, with a page for each.
- [Grid focus](./grid-focus.md): Let a person move through the table with the keys of a grid, and pass it with one press of Tab.
- [Row selection](./row-selection.md): Let a person select one row or many, with a checkbox, Space or code.
- [Cell range](./cell-range.md): Let a person select a block of cells by dragging, or with Shift and the arrow keys.
- [Editing](./cell-editing.md): Let a person change the value of a cell, check it first, and put it into your rows.
- [Entry mode](./entry-mode.md): Turn the table into a form for many cells at once, with Save and Cancel: a person moves with Tab and types.
- [Copy and paste](./copy-and-paste.md): Let a person copy cells as text, paste a block from a spreadsheet, and cut cells to move them.
- [Fill handle](./fill-handle.md): Let a person drag the corner of a range to fill more cells, with a series where the values have one step.
- [Undo and redo](./undo-and-redo.md): Let a person take a change back with Control+Z and put it on again with Control+Y.
- [Column resize](./column-resize.md): Let a person change the width of a column by dragging the edge of its header, or with the keyboard.
- [Column reorder](./column-reorder.md): Let a person move a column to another place by dragging its header, or with the keyboard.
- [Column pinning](./column-pinning.md): Keep columns at the start or the end edge of the table while the other columns scroll sideways.
- [Row window](./row-window.md): Render only the rows near the scroll frame, so a table of many thousand rows stays fast.
- [Tree rows](./tree-rows.md): Nest child rows under a row that opens and closes.
- [Detail rows](./detail-rows.md): Open one wide row of detail under a row.
- [Pinned and sticky rows](./pinned-rows.md): Keep rows, the header and the footer at an edge of the frame while the other rows scroll.
- [Table layout](./table-layout.md): Walk the rows and cells of a table as data, to render them with parts of your own.
- [Slot props](./slot-props.md): Build what each slot of a cell gets, for a renderer of your own that walks the table layout.
- [Owned attributes](./owned-attributes.md): Know which attributes of a row or cell are the table's, and drop them from what your own code passes.

## Reference

- [React API reference](./api-react.md): Public imports, parts, state changes and content contracts for `@ui-sdk-table/react`.
- [Vue API reference](./api-vue.md): Public imports, parts, state changes and content contracts for `@ui-sdk-table/vue`.
- [Svelte API reference](./api-svelte.md): Public imports, parts, state changes and content contracts for `@ui-sdk-table/svelte`.
- [Solid API reference](./api-solid.md): Public imports, parts, state changes and content contracts for `@ui-sdk-table/solid`.
- [Angular API reference](./api-angular.md): Public imports, parts, state changes and content contracts for `@ui-sdk-table/angular`.
- [Web Components API reference](./api-web-components.md): Public imports, parts, state changes and content contracts for `@ui-sdk-table/web`.
- [Vue reference Table](./reference-table.md): The props, events and slots of the complete `Table` from `@ui-sdk-table/vue/reference`, including each slot’s arguments.
- [ColumnDef](./reference-columns.md): Every key of a column definition, and the shapes of the state that names columns.
- [Controller](./reference-controller.md): The shared `TableController` methods and their argument and result types from `@ui-sdk-table/core`.
- [View](./reference-view.md): The shared `getView()` result and row types, plus the Vue helpers for search and edit drafts.
- [Messages](./reference-messages.md): Every text that the table writes itself, for the `messages` prop.
- [Formulas](./reference-formulas.md): The shared types of `@ui-sdk-table/core/formulas` and the separate Vue formula bar helper.
- [Export](./reference-export.md): The shared types of `controller.exportData()` and the file writers from `@ui-sdk-table/core/export`.

## Source and licence

The site adapts the homepage, design tokens and documentation components from [the UI SDK source](https://github.com/vercel-labs/ui/tree/0049e249c84e2157a00e39c9c7ff3f4f7e74240f/apps/docs), under the [Apache License 2.0](https://github.com/vercel-labs/ui/blob/0049e249c84e2157a00e39c9c7ff3f4f7e74240f/LICENSE). The Vue markup, table examples and explanations describe this independent extension. The layout of `llms.txt` follows the upstream package docs.
