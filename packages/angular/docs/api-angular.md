# Angular API reference

Public imports, parts, state changes and content contracts for `@ui-sdk-table/angular`.

## Which Table do I import?

The root entry exports `Table` as an alias for `TableRoot`, the directive for `<table uiTable>`. Write the elements of the parts inside it yourself. The separate `/reference` entry exports a component named `Table`, for `<table uiReferenceTable>`, that renders the complete structure.

## Parts

Each part is an attribute directive on an element that you write. Export it to a template variable to read its state, for example `#cell="uiTableCell"` and `cell.state().editing`. `TableBody` gives the visible rows and the header row count in `state()`, and `body()` of the root gives them with your row type. Add each directive to the `imports` of your component.

Give the root an accessible name. Use stable row ids. Grid coordinates start at zero and include the header rows.

- `TableRoot` → `<table>`. Attribute: `uiTable`.
- `TableHead` → `<thead>`. Attribute: `uiTableHead`.
- `TableBody` → `<tbody>`. Attribute: `uiTableBody`.
- `TableFoot` → `<tfoot>`. Attribute: `uiTableFoot`.
- `TableCol` → `<col>`. Attribute: `uiTableCol`. Inputs: `value: string`.
- `TableHeaderRow` → `<tr>`. Attribute: `uiTableHeaderRow`. Inputs: `value?: string | undefined; index: number`.
- `TableSpacer` → `<tr>`. Attribute: `uiTableSpacer`. Inputs: `value: string; size: number`.
- `TableColSpacer` → `<col>`. Attribute: `uiTableColSpacer`. Inputs: `value: string; size: number`.
- `TableCellSpacer` → `<td>`. Attribute: `uiTableCellSpacer`. Inputs: `value: string; size: number`.
- `TablePlainRow` → `<tr>`. Attribute: `uiTablePlainRow`. Inputs: `index: number; footer?: boolean | undefined`.
- `TableRow` → `<tr>`. Attribute: `uiTableRow`. Inputs: `value: string; index: number`.
- `TableCell` → `<td>`. Attribute: `uiTableCell`. Inputs: `value: string; row: number; col: number; header?: boolean | undefined; colspan?: number | undefined; rowspan?: number | undefined; span?: number | undefined`.
- `TableHeaderCell` → `<th>`. Attribute: `uiTableHeaderCell`. Inputs: `value: string; row: number; col: number; header?: boolean | undefined; colspan?: number | undefined; rowspan?: number | undefined; span?: number | undefined`. Set `header` for a column header.
- `TableEditor` → `<input>`. Attribute: `uiTableEditor`. Inputs: `value: string`.
- `TableFillHandle` → `<span>`. Attribute: `uiTableFillHandle`.
- `TableEditError` → `<span>`. Attribute: `uiTableEditError`. Inputs: `value: string`.
- `TableResizer` → `<span>`. Attribute: `uiTableResizer`. Inputs: `value: string`.

## Table options

Each option is an input of `uiTable` and of `uiReferenceTable`, with the name of the option. A boolean input takes the bare attribute, such as `editable`. The reference also has the attribute hooks below as inputs.

- `rows?` (`readonly Row[]`): The rows of the table. Each row needs a stable id (see `getRowId`). The table never changes or copies a row.
- `columns?` (`readonly ColumnDef<Row>[]`): The columns, in the order of the definitions. A column with `columns` is a header group.
- `getRowId?` (`(row: Row, index: number, parent: DataRow<Row> | null) => string | number`): A stable id for a row. Without it, the `id` property of the row is used. It must give the same id for the same row: the table reads it with new rows only.
- `getChildren?` (`(row: Row) => readonly Row[] | undefined`): The child rows of a row. With it, the table is a tree. Pass the same function while the tree is the same: a new function builds every row again, as new `rows` do.
- `locale?` (`string`): The locale of the texts that the table writes: numbers, dates, the search without case, and the signs of a formula that a person types. Without it, the formats use `en-US`. A format whose `formatOptions` has a `locale` keeps its own.
- `searchMode?` (`'contains' | 'fuzzy'`): How the search matches. `'contains'` (the default): the text of a cell holds the search, without case. `'fuzzy'`: the letters of the search are in the text in order.
- `fuzzyThreshold?` (`number`): With `searchMode: 'fuzzy'`, the score that a match must pass, from 0 to 1. Defaults to 0: every match in order passes.
- `sortChildren?` (`boolean`): Also sort the tree children of each row. Defaults to true.
- `canGroup?` (`(row: Row) => boolean`): Which rows go into groups. A row that it refuses stays out of every group and comes first, before the groups.
- `selection?` (`'single' | 'multiple'`): Row selection. Without it, rows cannot be selected.
- `canSelect?` (`(row: Row) => boolean`): Which rows can be selected. A row that it refuses has no selection, and `select` throws for it.
- `resizable?` (`boolean`): Whether a person can resize columns. A column can say otherwise. Defaults to false.
- `reorderable?` (`boolean`): Whether a person can move columns. A column can say otherwise. Defaults to false.
- `columnMinWidth?` (`number`): The smallest width of a column that has no `minWidth`, in pixels. Defaults to 48.
- `columnMaxWidth?` (`number`): The largest width of a column that has no `maxWidth`, in pixels. Without it, no limit.
- `messages?` (`Partial<TableMessages>`): Texts of the table in another language, or with other words.
- `controller?` (`TableController`): Gives the actions of the table to code outside it. Create one with `createTableController()`.
- `multiSort?` (`MultiSortMode`): Whether a press on a header can add its column to the sort. `'none'`: one column at a time, and a modifier key changes nothing. `'modifier'` (the default): a press with Shift, Control or Command adds the column. `'always'`: each press adds the column. Enter on a header follows the same rule. A `sort` that the owner sets is never cut to the mode.
- `alwaysSorted?` (`boolean`): Whether the table keeps a sort once it has one. With it, a press on the only column of the sort turns the order, ascending and descending, and never takes the sort away. Without it, the third press does. Defaults to false. It does not sort a table that starts without a sort; give `defaultSort` for that.
- `searchDebounce?` (`number`): How long the typing in a search field must pause before the table filters, in milliseconds, for a text from `inputSearch`. Defaults to 200. With 0, each text filters at once.
- `groupTotals?` (`boolean`): Whether a group row shows the total of each column in a cell under that column, as the footer does. The label of the group then covers the columns before the first total. It applies while a column in view has an `aggregate`; without one, and with `false`, a group row is one cell as wide as the table. Defaults to true.
- `totals?` (`TableTotalsSource`): Totals as the owner of the rows knows them. The footer, the group rows, `getTotals` and the totals of an export show them in place of what the rows of the table give. For rows from a server: the table has one page of them, and its own totals are of that page.
- `sort?` (`readonly SortRule[] | undefined`): The sort: the columns in the order in which they sort. Pass it to control the sort.
- `defaultSort?` (`readonly SortRule[] | undefined`)
- `filter?` (`FilterState | undefined`): The search and the filter of each column. Pass it to control the filter.
- `defaultFilter?` (`FilterState | undefined`)
- `groupBy?` (`readonly string[] | undefined`): The ids of the columns that group the rows, outermost first. Pass it to control the groups.
- `defaultGroupBy?` (`readonly string[] | undefined`)
- `page?` (`PageState | undefined`): With a page, the table shows one page of rows. Without it, all rows.
- `defaultPage?` (`PageState | undefined`)
- `expanded?` (`readonly string[] | undefined`): The ids of the expanded tree rows and groups.
- `defaultExpanded?` (`readonly string[] | undefined`)
- `selected?` (`string[] | undefined`): The ids of the selected rows.
- `defaultSelected?` (`string[] | undefined`)
- `columnVisibility?` (`ColumnVisibility | undefined`): Columns with `false` are hidden. The id of a header group hides all its columns.
- `defaultColumnVisibility?` (`ColumnVisibility | undefined`)
- `columnOrder?` (`readonly string[] | undefined`): Column ids in display order. Columns that are not listed come after, in definition order.
- `defaultColumnOrder?` (`readonly string[] | undefined`)
- `columnWidths?` (`ColumnWidths | undefined`): Column widths in pixels, by column id. A column without an entry has the width of its definition.
- `defaultColumnWidths?` (`ColumnWidths | undefined`)
- `columnPinning?` (`ColumnPinning | undefined`): The columns that stay at the start or the end edge while the rest scrolls.
- `defaultColumnPinning?` (`ColumnPinning | undefined`)
- `rowWindow?` (`boolean`): Render only the rows near the scroll frame, with a spacer for the rest. The frame is the nearest parent that scrolls, or the page. Defaults to false.
- `rowHeight?` (`number`): One height for every row, in pixels. Without it, the row window measures each row. With `hasDetail` it measures too, because a detail row has a height of its own, and this height is what a row counts with before.
- `estimatedRowHeight?` (`number`): The height of a row that the row window did not measure yet, in pixels. Defaults to 36.
- `overscan?` (`number`): How many rows more than the frame shows the row window renders on each side. Defaults to 8.
- `columnWindow?` (`boolean`): Render only the columns near the scroll frame, with a spacer cell in each row for the rest. Pinned columns and columns that lead the table are always rendered. Every column then has a width: a column without one is 150 pixels wide, so the style gives the table `table-layout: fixed` and `inline-size: var(--table-width)`. The frame is the nearest parent that scrolls sideways, or the page. Defaults to false.
- `stickyHeader?` (`boolean`): Whether the header rows stay at the top of the scroll frame. Defaults to false.
- `stickyFooter?` (`boolean`): Whether the footer row stays at the bottom of the scroll frame. Defaults to false.
- `hasDetail?` (`(row: Row) => boolean`): Which rows have a detail row: one wide row under the row, which opens and closes as a tree row does. Pass the same function while its answers are the same: a new function makes the table list its rows again.
- `rowPinning?` (`RowPinning | undefined`): The rows that stay at the top or the bottom edge. A filter or a page does not hide them. The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in the totals. A row with child rows cannot be pinned.
- `defaultRowPinning?` (`RowPinning | undefined`)
- `columnAggregates?` (`ColumnAggregates | undefined`): The function of the total of a column where a person chose one, by column id: `sum`, `mean`, `min`, `max`, `count`, `uniqueCount` or `first`. An entry wins over the `aggregate` of the column, and `null` takes the total of the column away. The footer, the group rows, `getTotals` and an export all follow it. With `totals` of the owner, the owner hears the change and gives the number of the chosen function.
- `defaultColumnAggregates?` (`ColumnAggregates | undefined`)
- `cellFormats?` (`CellFormats | undefined`): The formats of cells and of whole columns: how a value becomes text and how the cell looks, by row id and column id. A property of a cell wins over the same property of its column, and both win over the `format` of the column definition. The looks reach a cell as `data-align`, `data-bold`, `data-italic`, `data-color` and `data-fill`, and the style of the app gives them a meaning. The value is reported whole and shares what did not change, so an owner saves it as it is. Colour alone must not carry a meaning: a screen reader says the text of a cell, not its looks.
- `defaultCellFormats?` (`CellFormats | undefined`)
- `formulas?` (`FormulaEngine`): Turns formulas on: the value of `createFormulaEngine()` of the entry `@ui-sdk-table/core/formulas`. Pass one engine for the life of the table; a new engine at each render computes every formula again.
- `cellFormulas?` (`CellFormulas | undefined`): The formulas of the table, as data of the owner, in the stored form. `columns` makes a column computed: each row gets the value of the formula, also a row that comes later, and its cells cannot be edited. A formula that cannot be read, or column formulas that read each other in a circle, show an error in every row. Read only with `formulas`.
- `defaultCellFormulas?` (`CellFormulas | undefined`)
- `formatColors?` (`readonly string[]`): The names that `color` and `fill` of a cell format can have, such as `['red', 'amber', 'green']`. The table writes a name into `data-color` or `data-fill`, and the style of the app maps it to its own colours for light and dark. Without the option, a format can carry no colour.
- `sheet?` (`boolean`): The rules of a data sheet. In the editor, Enter saves and moves down (with Shift up), and an arrow key saves and moves when a character opened the editor. Inside a selected range, Enter and Tab walk the range and Tab on a cell stays in it; without a range, Tab on a cell leaves the table as before. Delete and Backspace empty the selected cells, a cut empties them too, and a paste repeats a block that fits the range a whole number of times. It is also a preset: `editable`, `cellSelection` and `history` are on unless one of them is set to false. Defaults to false.
- `history?` (`boolean | TableHistoryOptions`): Undo and redo for cell values: Control or Command with Z, and with Shift+Z or Y, on a cell, and `undo` and `redo` of the controller. A step is one report of `onCellEdit` that no listener refused. An undo reports the old values through `onCellEdit` with the reason `undo`, without `parse` and without the schema, and the owner of the rows puts them in. Rows need stable ids for it. With `manualPage`, a change of the page, the sort or the filter empties the history. Pass limits in place of `true` to change them. Defaults to the `sheet` option.
- `fillHandle?` (`boolean | 'vertical' | 'horizontal'`): The fill handle: a small part at the corner of the selected cells that a person drags to fill more cells, and with `sheet` the keys Control+D (fill down) and Control+R (fill forward). `'vertical'` and `'horizontal'` let a fill go along one axis only. Needs cell selection. Defaults to the `sheet` option.
- `editable?` (`boolean`): Whether a person can edit cells. A column can say otherwise. Defaults to the `sheet` option, else to `entry`.
- `entry?` (`boolean`): A mode for entering data, which an app can turn on and off, for example with an Edit button. While it is on, cells can be edited unless `editable` is false or a column says otherwise, one plain press on a cell opens its editor, and Tab and Shift+Tab on a cell and in the editor go to the next and the previous cell that can be edited, across the rows. From the last such cell Tab leaves the table, and from the first Shift+Tab. Inside a selected range of more than one cell, Tab keeps the rule of the range. Defaults to false.
- `pickCells?` (`boolean`): The pick mode, for a field that writes a formula: while it is on, a press or a drag on cells of the body picks them, and a press on a letter of `columnLetters` picks its column. A pick changes nothing else: the active cell, the selected cells, an open editor, focus and the caret of a field stay. The picked cells go to `pickedCells` and show `data-picked`. An app turns it on and off, for example while the text of its field starts with `=`, and puts the address of the pick (`getRangeAddress`) into the text. The root shows `data-pick`. Defaults to false.
- `pickedCells?` (`CellPick | null | undefined`): The cells of the last pick, as places in the grid like `cellRange`, or `null`. It goes back to `null` when `pickCells` goes off.
- `defaultPickedCells?` (`CellPick | null | undefined`)
- `cellSelection?` (`boolean`): Whether a person can select a range of cells, to copy it or to paste into it. Defaults to the `sheet` option.
- `columnLetters?` (`boolean`): A row of letters above the header rows, as a spreadsheet has: A, B, C, then AA. It is the place where a person selects whole columns, as the row numbers of `rowNumberColumn()` are for whole rows: a press on a letter selects the cells of its column, with Shift the columns from the active cell to it, and a drag over letters selects those columns. Space on a letter selects its column, and Shift with an arrow takes the next columns. The cell above the row numbers selects every cell. A column that leads the table has an empty letter cell that selects nothing. A letter is the place of the column among the columns in view. The row is grid row 0: it counts in `aria-rowindex`, `aria-rowcount` and the rows of `cellRange`, and it sticks with `stickyHeader`. An export does not hold it. Selecting needs `cellSelection`; this option is not part of `sheet`. Defaults to false.
- `cellRange?` (`CellRange | null | undefined`): The selected range of cells, from the cell where it started to the cell it reaches, or `null`. A cell is a place in the grid: `row` counts the header rows first, as `aria-rowindex` does, from 0. A range holds body rows only. It goes away when other rows or columns come to its places.
- `defaultCellRange?` (`CellRange | null | undefined`)
- `manualSort?` (`boolean`): The rows come from a server in sort order. The table does not sort them. The `sort` state still changes, so the caller knows what to ask for.
- `manualFilter?` (`boolean`): The rows come from a server with the search and the column filters applied. The table does not filter them. Facets and totals are of the rows that the table has; give `facets` for the choices of every row, and `totals` for the totals of every row.
- `facets?` (`Readonly<Record<string, ColumnFacetsSource>>`): The facets of columns as the owner of the rows knows them, by column id. `getFacets` answers with them in place of what the rows of the table hold. A server that filters knows every value of a column; the rows that it sends hold only the values that pass.
- `manualPage?` (`boolean`): The rows are one page from a server. The table shows them all, and the pages come from `rowCount`. Every other feature works on the rows that the table has: an export, the totals and "select all" are of this page. Give `totals` for the totals that the server knows.
- `rowCount?` (`number | undefined`): How many rows the server has after its filter, for `manualPage`. Without it, a full page has a next page and a page that is not full is the last. An empty page after the first then sends the table one page back, so keep the rows of the page before, or set `loading`, while a page loads. `lastPage` needs the count.
- `loading?` (`boolean`): Whether new rows are on their way. The table says so to assistive technology and keeps its rows.
- `hasMore?` (`boolean`): Whether the server has more rows after the ones in `rows`. Give it to load rows while the person scrolls: when the end of the rows comes within one frame of the scroll frame, the table runs `onLoadMore`. Append the rows that come, and set `loading` while they load. A new sort, filter or grouping scrolls the frame up to the top of the table: replace the rows then. While it is true, `aria-rowcount` is -1, a count that is not known. As with `manualPage`, a formula cannot name a cell, and a new sort or filter empties the history. Not together with `manualPage` or a `page`: a page shows a part of the rows that came, so its end is always near.

## Models and change notifications

Bind a signal with `[(selected)]="selected"`, or pass `[selected]` and accept the value in `(selectedChange)`. `(beforeSelectedChange)` runs first: `$event` holds the details of the change and the new `value`, and `$event.cancel()` refuses it. `(cellEdit)` emits the edits in `$event.value`, and a commit emits its details with `value`.

Use the `default` form for initial state without owner updates. A commit reports the end of an operation, not each intermediate change.

- `(sortChange)` (`readonly SortRule[]`): The new `sort`, after a change that was not canceled. `[(sort)]` listens to it.
- `(beforeSortChange)` (`TableChange<readonly SortRule[]>`): Runs before `sort` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(filterChange)` (`FilterState`): The new `filter`, after a change that was not canceled. `[(filter)]` listens to it.
- `(beforeFilterChange)` (`TableChange<FilterState>`): Runs before `filter` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(groupByChange)` (`readonly string[]`): The new `groupBy`, after a change that was not canceled. `[(groupBy)]` listens to it.
- `(beforeGroupByChange)` (`TableChange<readonly string[]>`): Runs before `groupBy` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(pageChange)` (`PageState | undefined`): The new `page`, after a change that was not canceled. `[(page)]` listens to it.
- `(beforePageChange)` (`TableChange<PageState | undefined>`): Runs before `page` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(expandedChange)` (`readonly string[]`): The new `expanded`, after a change that was not canceled. `[(expanded)]` listens to it.
- `(beforeExpandedChange)` (`TableChange<readonly string[]>`): Runs before `expanded` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(selectedChange)` (`string[]`): The new `selected`, after a change that was not canceled. `[(selected)]` listens to it.
- `(beforeSelectedChange)` (`TableChange<string[]>`): Runs before `selected` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(columnVisibilityChange)` (`Readonly<Record<string, boolean>>`): The new `columnVisibility`, after a change that was not canceled. `[(columnVisibility)]` listens to it.
- `(beforeColumnVisibilityChange)` (`TableChange<Readonly<Record<string, boolean>>>`): Runs before `columnVisibility` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(columnOrderChange)` (`readonly string[]`): The new `columnOrder`, after a change that was not canceled. `[(columnOrder)]` listens to it.
- `(beforeColumnOrderChange)` (`TableChange<readonly string[]>`): Runs before `columnOrder` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(columnWidthsChange)` (`Readonly<Record<string, number>>`): The new `columnWidths`, after a change that was not canceled. `[(columnWidths)]` listens to it.
- `(beforeColumnWidthsChange)` (`TableChange<Readonly<Record<string, number>>>`): Runs before `columnWidths` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(columnWidthsCommit)` (`TableCommit<Readonly<Record<string, number>>>`): Runs once when a resize ends: on release of the handle, and after each key.
- `(columnPinningChange)` (`ColumnPinning`): The new `columnPinning`, after a change that was not canceled. `[(columnPinning)]` listens to it.
- `(beforeColumnPinningChange)` (`TableChange<ColumnPinning>`): Runs before `columnPinning` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(rowPinningChange)` (`RowPinning`): The new `rowPinning`, after a change that was not canceled. `[(rowPinning)]` listens to it.
- `(beforeRowPinningChange)` (`TableChange<RowPinning>`): Runs before `rowPinning` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(columnAggregatesChange)` (`Readonly<Record<string, AggregateName | null>>`): The new `columnAggregates`, after a change that was not canceled. `[(columnAggregates)]` listens to it.
- `(beforeColumnAggregatesChange)` (`TableChange<Readonly<Record<string, AggregateName | null>>>`): Runs before `columnAggregates` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(cellFormatsChange)` (`CellFormats`): The new `cellFormats`, after a change that was not canceled. `[(cellFormats)]` listens to it.
- `(beforeCellFormatsChange)` (`TableChange<CellFormats>`): Runs before `cellFormats` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(cellFormulasChange)` (`CellFormulas`): The new `cellFormulas`, after a change that was not canceled. `[(cellFormulas)]` listens to it.
- `(beforeCellFormulasChange)` (`TableFormulasChange`): Runs before `cellFormulas` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(cellEdit)` (`TableCellEdit<Row>`): Runs when cells got new values: one cell from the editor or from `editCell`, many cells from a paste. `$event.value` holds the edits. The table does not change the rows: put the values into your rows and pass the new rows, which `applyEdits` does for plain rows. `$event.cancel()` refuses the edit.
- `(cellRangeChange)` (`CellRange | null`): The new `cellRange`, after a change that was not canceled. `[(cellRange)]` listens to it.
- `(beforeCellRangeChange)` (`TableChange<CellRange | null>`): Runs before `cellRange` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(cellRangeCommit)` (`TableCommit<CellRange | null>`): Runs once when a drag that changed the range ends.
- `(pickedCellsChange)` (`CellPick | null`): The new `pickedCells`, after a change that was not canceled. `[(pickedCells)]` listens to it.
- `(beforePickedCellsChange)` (`TableChange<CellPick | null>`): Runs before `pickedCells` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now.
- `(pickedCellsCommit)` (`TableCommit<CellPick>`): Runs once when a drag that changed the pick ends.
- `(loadMore)` (`TableLoadMoreDetails`): Runs when the end of the rows comes near the scroll frame while `hasMore` is true and `loading` is not. Load the rows after the cursor that you hold and append them. After a load that failed or brought no rows, `loadMore()` of the controller asks again.

## Reference content

Fill a place with `<ng-template uiTableSlot="cell" let-cell>`, or a column-specific name such as `uiTableSlot="col-name"`. The directive is `TableSlot`. `let-cell` reads the argument named below. Pass your rows to `[uiTableSlotRows]` to give `cell.row` the type of your rows.

Column-specific keys take precedence over their generic counterparts. Each entry below names the argument, not the return type.

- `header-{column id}`: `HeaderSlotProps<Row>`.
- `col-{column id}`: `CellSlotProps<Row>`.
- `foot-{column id}`: `FootSlotProps<Row>`.
- `group-total-{column id}`: `GroupTotalSlotProps<Row>`.
- `edit-{column id}`: `EditorSlotProps<Row>`.
- `editor`: `EditorSlotProps<Row>`.
- `header`: `HeaderSlotProps<Row>`.
- `cell`: `CellSlotProps<Row>`.
- `foot`: `FootSlotProps<Row>`.
- `group`: `GroupSlotProps<Row>`.
- `group-total`: `GroupTotalSlotProps<Row>`.
- `row-header`: `RowHeaderSlotProps<Row>`.
- `letter`: `LetterSlotProps<Row>`.
- `detail`: `DetailSlotProps<Row>`.
- `empty`: no argument.
- `loading`: no argument.

### HeaderSlotProps

- `column` (`ColumnDef<Row>`): The definition of the column.
- `label` (`string`): The header text: `column.header`, or the column id.
- `leaf` (`boolean`): False for a header group, which holds columns and no cells.
- `sort` (`SortDirection | undefined`): The direction of the column in the sort, `'asc'` or `'desc'`, or `undefined` when it does not sort.
- `sortIndex` (`number | undefined`): The place of the column in the sort, from 1. With several columns in the sort, the first one sorts first.
- `toggleSort` (`(event?: Event) => void`): Sorts by the column as a press on the header does. Pass the event: with `multiSort`, its keys decide whether the column joins the sort.
- `pin` (`'start' | 'end' | undefined`): The edge that the column is pinned to, or `undefined`.
- `selectColumn` (`(event?: Event) => void`): Selects the cells of the column, for a control in its header. With Shift in the event, the columns from the active cell to this one. It throws for a header group and without the `cellSelection` option.
- `formula` (`string | undefined`): The formula of a computed column, as a person reads it. `undefined` for a column without one.

### CellSlotProps

- `row` (`Row`): The row object of the data, as the owner passed it.
- `node` (`DataRow<Row>`): The node of the row in the row model: its id, its parent and its children.
- `column` (`ColumnDef<Row>`): The definition of the column.
- `value` (`unknown`): The value of the cell: `value` of the column, else the property that `key` names.
- `text` (`string`): The value as text, with the format of the cell, else of its column.
- `format` (`CellFormat | undefined`): The format that the cell has of its own, from `cellFormats`: the format of its column with the format of the cell over it. `undefined` when neither says anything. Its looks are also on the cell as `data-align`, `data-bold`, `data-italic`, `data-color` and `data-fill`.
- `selected` (`boolean`): Whether the row is selected.
- `expanded` (`boolean`): Whether the row is open: its child rows or its detail row show.
- `expandable` (`boolean`): Whether the row can open: it has child rows or a detail row.
- `level` (`number`): Tree and group levels above this row, from 0.
- `pinned` (`RowPin | undefined`): The edge that the row is pinned to.
- `toggleSelected` (`(event?: Event) => void`): Selects the row or takes it out of the selection, for a checkbox in the cell.
- `toggleExpanded` (`(event?: Event) => void`): Opens or closes the row, for a button in the cell.
- `formula` (`{ text: string; error?: { code: FormulaError; message: string } } | undefined`): With formulas: the formula of the cell as a person reads it, and the code and the words of an error value. `undefined` for a cell with neither. The error is also on the cell as `data-formula-error`.

### FootSlotProps

- `column` (`ColumnDef<Row>`): The column of the cell.
- `value` (`unknown`): The total of the column, or `undefined` for a column without an `aggregate`.
- `text` (`string`): The total as text, with the format of the column, or an empty text.
- `totals` (`Record<string, unknown>`): The totals of every column that has one, by column id.
- `aggregate` (`AggregateName | 'custom' | undefined`): The function of the total: one of the built-in names, `custom` for a function of the column, or `undefined` without a total.
- `setAggregate` (`(aggregate: AggregateName | null | undefined, event?: Event) => void`): Chooses the function of the total of this column, for a picker in the footer. `null` takes the total away, and `undefined` gives the column the `aggregate` of its definition back. The group rows and an export follow.

### GroupTotalSlotProps

- `group` (`GroupRow<Row>`): The group of the row.
- `column` (`ColumnDef<Row>`): The column of the cell.
- `value` (`unknown`): The total of the column over the rows of the group. `undefined` for a column without an `aggregate`.
- `text` (`string`): The total as text, with the format of the column, or an empty text.
- `totals` (`Record<string, unknown>`): The totals of every column that has one, by column id.
- `aggregate` (`AggregateName | 'custom' | undefined`): The function of the total: one of the built-in names, `custom` for a function of the column, or `undefined` without a total.
- `expanded` (`boolean`): Whether the group is open.
- `level` (`number`): The groups above this one, from 0.
- `path` (`readonly GroupPathEntry<Row>[]`): The groups from the outermost one down to this group.

### EditorSlotProps

- `row` (`Row`): The row object of the data, as the owner passed it.
- `node` (`DataRow<Row>`): The node of the row in the row model: its id, its parent and its children.
- `column` (`ColumnDef<Row>`): The definition of the column.
- `value` (`unknown`): The value of the cell now.
- `text` (`string`): The value as plain text, without a format: 0.25 for a cell that shows 25 %. `save` takes a value.
- `error` (`string | undefined`): Why the last value was refused.
- `checking` (`boolean`): A check that takes time runs for a saved value. A save does nothing until it answers.
- `mode` (`'replace' | 'edit'`): How the editor was opened. `replace`: the person typed a character on the cell, which is `typed`, and means to write over the value. `edit`: Enter, F2, a double press or code opened it, to change the value.
- `typed` (`string | undefined`): The character that opened the editor, or `undefined`.
- `save` (`(value: unknown, event?: Event) => void`): Saves a value, with the check of the column, and closes the editor. A value that is refused keeps the editor open, and `error` says why.
- `cancel` (`() => void`): Closes the editor without a save. Focus goes back to the cell.
- `formula` (`string | undefined`): With formulas: the formula of the cell as a person reads it, such as `=C2*D2`. A save of a text that starts with `=` sets a formula.
- `inputMode` (`'decimal' | undefined`): `decimal` when a field of numbers should ask a phone for its number keyboard (`numberKeyboard` of the column), else `undefined`. Put it on the field as `inputmode`.

### GroupSlotProps

- `group` (`GroupRow<Row>`): The group: its id, the column and the value that make it, and its rows.
- `column` (`ColumnDef<Row> | undefined`): The column that makes the group.
- `text` (`string`): The value of the group as text, with the format of its column.
- `expanded` (`boolean`): Whether the group is open.
- `level` (`number`): The groups above this one, from 0.
- `totals` (`Record<string, unknown>`): Column totals of the rows in the group.
- `totalTexts` (`Record<string, string>`): The totals as text, with the format of their columns, by column id.
- `path` (`readonly GroupPathEntry<Row>[]`): The groups from the outermost one down to this group, each with its column, its value and its text: "Europe", then "Finland".
- `covered` (`readonly ColumnDef<Row>[]`): The columns that this cell covers. With totals under their columns, a total of one of these columns has no cell of its own.
- `toggleExpanded` (`(event?: Event) => void`): Opens or closes the group, for a button in the cell.

### RowHeaderSlotProps

- `row` (`Row`): The row object of the data, as the owner passed it.
- `node` (`DataRow<Row>`): The node of the row in the row model: its id, its parent and its children.
- `column` (`ColumnDef<Row>`): The definition of the column with `rowHeader`.
- `number` (`number`): The number of the row, from 1: its place among the rows that the table shows, counted over the pages.
- `selectRow` (`(event?: Event) => void`): Selects the cells of the row. With Shift in the event, the rows from the active cell to this one. A press on the cell does the same; this is for a control inside it. It throws without the `cellSelection` option.

### LetterSlotProps

- `column` (`ColumnDef<Row>`): The definition of the column under the letter.
- `letter` (`string | undefined`): The letter of the column: its place among the columns in view. `undefined` for a column that leads the table.
- `corner` (`boolean`): Whether the cell is the corner, above the row numbers, which selects every cell.
- `selectColumn` (`(event?: Event) => void`): Selects what a press on the cell selects: the cells of the column, with Shift in the event from the active cell on, or every cell from the corner. A press on the cell does the same; this is for a control inside it. It throws for an empty cell of a column that leads, and without the `cellSelection` option.

### DetailSlotProps

- `row` (`Row`): The row object of the data, as the owner passed it.
- `node` (`DataRow<Row>`): The node of the row in the row model: its id, its parent and its children.
- `toggleExpanded` (`(event?: Event) => void`): Closes the detail row.

### Attributes of generated elements

- `rowAttrs?` (`((context: RowAttrsContext<Row>) => PartAttrs | undefined) | undefined`): Attributes of a `tr` element.
- `cellAttrs?` (`((context: CellAttrsContext<Row>) => PartAttrs | undefined) | undefined`): Attributes of a `th` or `td` element.
- `sectionAttrs?` (`| { head?: PartAttrs | undefined; body?: PartAttrs | undefined; foot?: PartAttrs | undefined } | undefined`): Attributes of the `thead`, `tbody` and `tfoot` elements.

## Controller and ref

Pass one stable `createTableController()` result as `controller`. Call it after mount. Use `TableController` from `@ui-sdk-table/core` for the method signatures; a DOM ref is not a table controller.

See the [controller methods](./reference-controller.md), [view fields](./reference-view.md), [column definitions](./reference-columns.md) and [messages](./reference-messages.md).

## Optional modules

Import the formula engine from `@ui-sdk-table/core/formulas` and the export writers from `@ui-sdk-table/core/export`. `@ui-sdk-table/angular` has neither adapter subpath. Import shared row, format and formula types from `@ui-sdk-table/core` unless listed below.

## Public entries and exports

Each heading is an import path. Use `import type` for a type-only export.

### @ui-sdk-table/angular

- `ColumnDef` (type)
- `createTableController` (value)
- `SortRule` (type)
- `Table` (value)
- `TableBody` (value)
- `TableBodyState` (type)
- `TableCell` (value)
- `TableCellEdit` (type)
- `TableCellSpacer` (value)
- `TableCellState` (type)
- `TableChange` (type)
- `TableChangeDetails` (type)
- `TableCol` (value)
- `TableColSpacer` (value)
- `TableCommit` (type)
- `TableEditError` (value)
- `TableEditor` (value)
- `TableFillHandle` (value)
- `TableFoot` (value)
- `TableFormulasChange` (type)
- `TableHead` (value)
- `TableHeaderCell` (value)
- `TableHeaderRow` (value)
- `TableOptions` (type)
- `TablePlainRow` (value)
- `TableResizer` (value)
- `TableRoot` (value)
- `TableRow` (value)
- `TableRowState` (type)
- `TableSpacer` (value)

### @ui-sdk-table/angular/reference

- `ReferenceContent` (value)
- `Table` (value)
- `TableSlot` (value)
- `TableSlotContext` (type)
- `TableSlotName` (type)
