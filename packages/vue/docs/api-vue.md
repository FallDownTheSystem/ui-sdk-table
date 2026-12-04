# Vue API reference

Public imports, parts, state changes and content contracts for `@ui-sdk-table/vue`.

## Which Table do I import?

Use `TableRoot` for a composition that supplies its own parts. The root entry retains `Table` as the complete reference composition. The explicit `/reference` entry exports that same `Table`, not `TableRoot`.

## Parts

Use the default scoped slot of a part to read its state. The body slot receives the visible rows and the header row count.

Give the root an accessible name. Use stable row ids. Grid coordinates start at zero and include the header rows.

- `TableRoot` → `<table>`.
- `TableHead` → `<thead>`.
- `TableBody` → `<tbody>`.
- `TableFoot` → `<tfoot>`.
- `TableCol` → `<col>`. Inputs: `value: string`.
- `TableHeaderRow` → `<tr>`. Inputs: `value?: string | undefined; index: number`.
- `TableSpacer` → `<tr>`. Inputs: `value: string; size: number`.
- `TableColSpacer` → `<col>`. Inputs: `value: string; size: number`.
- `TableCellSpacer` → `<td>`. Inputs: `value: string; size: number`.
- `TablePlainRow` → `<tr>`. Inputs: `index: number; footer?: boolean | undefined`.
- `TableRow` → `<tr>`. Inputs: `value: string; index: number`.
- `TableCell` → `<td>`. Inputs: `value: string; row: number; col: number; header?: boolean | undefined; colspan?: number | undefined; rowspan?: number | undefined; span?: number | undefined`.
- `TableHeaderCell` → `<th>`. Inputs: `value: string; row: number; col: number; header?: boolean | undefined; colspan?: number | undefined; rowspan?: number | undefined; span?: number | undefined`. Set `header` for a column header.
- `TableEditor` → `<input>`. Inputs: `value: string`.
- `TableFillHandle` → `<span>`.
- `TableEditError` → `<span>`. Inputs: `value: string`.
- `TableResizer` → `<span>`. Inputs: `value: string`.

## Table options

These are the shared options of the reference `TableProps<Row>`; the reference also accepts the attribute hooks below.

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

Bind a controlled model with `v-model:selected`. The reference emits `selectedChange(next, details)` first, then `update:selected` unless a listener calls `details.cancel()`. Use `@selected-change` in templates. See the full [Table props, events and slots](./reference-table.md).

Use the `default` form for initial state without owner updates. A commit reports the end of an operation, not each intermediate change.

- `update:sort` (`(value: readonly SortRule[]) => void`)
- `update:filter` (`(value: FilterState) => void`)
- `update:groupBy` (`(value: readonly string[]) => void`)
- `update:page` (`(value: PageState | undefined) => void`)
- `update:expanded` (`(value: readonly string[]) => void`)
- `update:selected` (`(value: string[]) => void`)
- `update:columnVisibility` (`(value: ColumnVisibility) => void`)
- `update:columnOrder` (`(value: readonly string[]) => void`)
- `update:columnWidths` (`(value: ColumnWidths) => void`)
- `update:columnPinning` (`(value: ColumnPinning) => void`)
- `update:rowPinning` (`(value: RowPinning) => void`)
- `update:columnAggregates` (`(value: ColumnAggregates) => void`)
- `update:cellFormats` (`(value: CellFormats) => void`)
- `update:cellFormulas` (`(value: CellFormulas) => void`)
- `update:cellRange` (`(value: CellRange | null) => void`)
- `update:pickedCells` (`(value: CellPick | null) => void`)
- `sortChange` (`(value: readonly SortRule[], details: TableChangeDetails) => void`)
- `filterChange` (`(value: FilterState, details: TableChangeDetails) => void`)
- `groupByChange` (`(value: readonly string[], details: TableChangeDetails) => void`)
- `pageChange` (`(value: PageState | undefined, details: TableChangeDetails) => void`)
- `expandedChange` (`(value: readonly string[], details: TableChangeDetails) => void`)
- `selectedChange` (`(value: string[], details: TableChangeDetails) => void`)
- `columnVisibilityChange` (`(value: ColumnVisibility, details: TableChangeDetails) => void`)
- `columnOrderChange` (`(value: readonly string[], details: TableChangeDetails) => void`)
- `columnWidthsChange` (`(value: ColumnWidths, details: TableChangeDetails) => void`)
- `columnWidthsCommit` (`(value: ColumnWidths, details: TableCommitDetails) => void`)
- `columnPinningChange` (`(value: ColumnPinning, details: TableChangeDetails) => void`)
- `rowPinningChange` (`(value: RowPinning, details: TableChangeDetails) => void`)
- `columnAggregatesChange` (`(value: ColumnAggregates, details: TableChangeDetails) => void`)
- `cellFormatsChange` (`(value: CellFormats, details: TableChangeDetails) => void`)
- `cellFormulasChange` (`(value: CellFormulas, details: TableChangeDetails) => void`)
- `cellRangeChange` (`(value: CellRange | null, details: TableChangeDetails) => void`)
- `cellRangeCommit` (`(value: CellRange | null, details: TableCommitDetails) => void`)
- `pickedCellsChange` (`(value: CellPick | null, details: TableChangeDetails) => void`)
- `pickedCellsCommit` (`(value: CellPick, details: TableCommitDetails) => void`)
- `cellEdit` (`(edits: readonly CellEdit<any>[], details: TableEditDetails) => void`): Cells got new values. Put them into the rows; `details.cancel()` refuses them.
- `loadMore` (`(details: TableLoadMoreDetails) => void`)

## Reference content

The reference `TableProps<Row>`, `TableEmits` and `TableSlots<Row>` describe the props, emitted events and scoped slots. Supply `#cell` or a column-specific scoped slot such as `#col-name`.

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

See the [scoped slot arguments](./reference-table.md#slot-props).

### Attributes of generated elements

- `rowAttrs?` (`((context: RowAttrsContext<Row>) => PartAttrs | undefined) | undefined`): Attributes of a `tr` element.
- `cellAttrs?` (`((context: CellAttrsContext<Row>) => PartAttrs | undefined) | undefined`): Attributes of a `th` or `td` element.
- `sectionAttrs?` (`| { head?: PartAttrs | undefined; body?: PartAttrs | undefined; foot?: PartAttrs | undefined } | undefined`): Attributes of the `thead`, `tbody` and `tfoot` elements.

## Controller and ref

Pass `createTableController()` as `controller`, or use `api` on the mounted reference component (`TableInstance<Row>`). The Vue controller can queue a subscription before mount.

See the [controller methods](./reference-controller.md), [view fields](./reference-view.md), [column definitions](./reference-columns.md) and [messages](./reference-messages.md).

## Optional modules

Import formula helpers from `@ui-sdk-table/vue/formulas` and export writers from `@ui-sdk-table/vue/export`. The root also exports Vue composables, including `useEditDraft`, `useSelectionSummary`, `useTableView` and `useTableSearch`.

## Public entries and exports

Each heading is an import path. Use `import type` for a type-only export.

### @ui-sdk-table/vue

- `aggregateName` (value)
- `AggregateName` (type)
- `applyEdits` (value)
- `BooleanFormatOptions` (type)
- `CELL_ALIGNS` (value)
- `CELL_DATE_STYLES` (value)
- `CELL_FORMAT_NAMES` (value)
- `CellAttrsContext` (type)
- `CellEdit` (type)
- `CellFormat` (type)
- `CellFormatName` (type)
- `CellFormatPatch` (type)
- `CellFormats` (type)
- `CellFormulas` (type)
- `cellKey` (value)
- `CellPick` (type)
- `CellRange` (type)
- `CellRef` (type)
- `CellSelectionView` (type)
- `CellSlotProps` (type)
- `cellValue` (value)
- `ColumnAggregates` (type)
- `ColumnDef` (type)
- `ColumnFacets` (type)
- `ColumnFacetsSource` (type)
- `ColumnFacetValue` (type)
- `columnLetter` (value)
- `ColumnPin` (type)
- `ColumnPinning` (type)
- `ColumnTotal` (type)
- `ColumnVisibility` (type)
- `ColumnWidths` (type)
- `CommonFormatOptions` (type)
- `createDebounce` (value)
- `createTableController` (value)
- `CurrencyFormatOptions` (type)
- `DataRow` (type)
- `DateFormatOptions` (type)
- `Debounce` (type)
- `DebounceOptions` (type)
- `defaultMessages` (value)
- `DetailSlotProps` (type)
- `EditDraft` (type)
- `EditDraftOptions` (type)
- `EditDraftSave` (type)
- `EditorSlotProps` (type)
- `EmailFormatOptions` (type)
- `emptyValue` (value)
- `ExportData` (type)
- `ExportOptions` (type)
- `FacetOptions` (type)
- `FillDirection` (type)
- `FillDraft` (type)
- `fillLine` (value)
- `fillValues` (value)
- `FillWay` (type)
- `FilterKind` (type)
- `FilterState` (type)
- `FootSlotProps` (type)
- `FormatName` (type)
- `FormatOptions` (type)
- `FormatPlace` (type)
- `FormatTarget` (type)
- `FORMULA_ERRORS` (value)
- `FormulaEngine` (type)
- `FormulaError` (type)
- `FormulaFunctionInfo` (type)
- `FormulaIssue` (type)
- `FormulaReference` (type)
- `FormulaReferenceMark` (type)
- `FormulaSheet` (type)
- `GroupPathEntry` (type)
- `GroupRow` (type)
- `GroupSlotProps` (type)
- `GroupTotalSlotProps` (type)
- `HeaderSlotProps` (type)
- `HistoryEntry` (type)
- `isEmptyFilter` (value)
- `isFormulaError` (value)
- `isNumericFormat` (value)
- `lettersByColumn` (value)
- `LetterSlotProps` (type)
- `linkOf` (value)
- `Move` (type)
- `moveFrom` (value)
- `MultiSortMode` (type)
- `NumberFormatOptions` (type)
- `PageState` (type)
- `PageUnit` (type)
- `PartAttrs` (type)
- `PercentageFormatOptions` (type)
- `PeriodFormatOptions` (type)
- `PickKey` (type)
- `PickMoveOptions` (type)
- `pruneFormats` (value)
- `RangeSummary` (type)
- `RelativeTimeFormatOptions` (type)
- `resolveFormat` (value)
- `revertFormats` (value)
- `RowAlign` (type)
- `RowAttrsContext` (type)
- `RowHeaderSlotProps` (type)
- `rowNumberColumn` (value)
- `RowPin` (type)
- `RowPinning` (type)
- `SelectionSummaryOptions` (type)
- `setFormats` (value)
- `sliderBounds` (value)
- `SortRule` (type)
- `StandardSchemaV1` (type)
- `summarize` (value)
- `Table` (value)
- `TableAttrsProps` (type)
- `TableBody` (value)
- `TableCell` (value)
- `TableCellSpacer` (value)
- `TableChangeDetails` (type)
- `TableCol` (value)
- `TableColSpacer` (value)
- `TableCommitDetails` (type)
- `TableController` (type)
- `TableEditDetails` (type)
- `TableEditError` (value)
- `TableEditor` (value)
- `TableEditReason` (type)
- `TableEmits` (type)
- `TableFillHandle` (value)
- `TableFoot` (value)
- `TableHead` (value)
- `TableHeaderCell` (value)
- `TableHeaderRow` (value)
- `TableHistoryOptions` (type)
- `TableInstance` (type)
- `TableLoadMoreDetails` (type)
- `TableMessages` (type)
- `TablePlainRow` (value)
- `TableProps` (type)
- `TableResizer` (value)
- `TableRoot` (value)
- `TableRow` (value)
- `TableSearch` (type)
- `TableSlots` (type)
- `TableSpacer` (value)
- `TableStepReason` (type)
- `TableTotalsSource` (type)
- `TableView` (type)
- `toText` (value)
- `TruncateFormatOptions` (type)
- `UrlFormatOptions` (type)
- `useEditDraft` (value)
- `useSelectionSummary` (value)
- `useTableSearch` (value)
- `useTableView` (value)

### @ui-sdk-table/vue/reference

- `CellAttrsContext` (type)
- `CellSlotProps` (type)
- `DetailSlotProps` (type)
- `EditorSlotProps` (type)
- `FootSlotProps` (type)
- `GroupSlotProps` (type)
- `GroupTotalSlotProps` (type)
- `HeaderSlotProps` (type)
- `LetterSlotProps` (type)
- `PartAttrs` (type)
- `RowAttrsContext` (type)
- `RowHeaderSlotProps` (type)
- `Table` (value)
- `TableAttrsProps` (type)
- `TableEmits` (type)
- `TableInstance` (type)
- `TableProps` (type)
- `TableSlots` (type)

### @ui-sdk-table/vue/export

- `CsvOptions` (type)
- `downloadCsv` (value)
- `downloadFile` (value)
- `downloadXlsx` (value)
- `ExportCell` (type)
- `ExportColumn` (type)
- `ExportData` (type)
- `ExportOptions` (type)
- `ExportRow` (type)
- `toCsv` (value)
- `toXlsx` (value)
- `XLSX_TYPE` (value)
- `XlsxFormulas` (type)
- `XlsxOptions` (type)
- `zip` (value)
- `ZipFile` (type)

### @ui-sdk-table/vue/formulas

- `CellFormulas` (type)
- `compileRowFormula` (value)
- `createFormulaEngine` (value)
- `describeFormulaIssue` (value)
- `EXCEL_FUNCTIONS` (value)
- `excelFormulas` (value)
- `FORMULA_ERRORS` (value)
- `FORMULA_FUNCTIONS` (value)
- `FormulaArgument` (type)
- `formulaAt` (value)
- `FormulaBar` (type)
- `formulaColumn` (value)
- `FormulaColumnDef` (type)
- `FormulaEngine` (type)
- `FormulaEngineOptions` (type)
- `FormulaError` (type)
- `FormulaFunctionGroup` (type)
- `FormulaFunctionInfo` (type)
- `formulaHelp` (value)
- `FormulaHelp` (type)
- `FormulaHelpOptions` (type)
- `FormulaIssue` (type)
- `FormulaIssueCode` (type)
- `FormulaOptions` (type)
- `FormulaReference` (type)
- `FormulaReferenceMark` (type)
- `FormulaSheet` (type)
- `formulaShows` (value)
- `FormulaShows` (type)
- `formulaSigns` (value)
- `FormulaSigns` (type)
- `FormulaTextOptions` (type)
- `FormulaToken` (type)
- `FormulaTokenKind` (type)
- `insertReference` (value)
- `isFormulaError` (value)
- `parseFormula` (value)
- `printFormula` (value)
- `pruneFormulas` (value)
- `revertFormulas` (value)
- `setFormulas` (value)
- `useFormulaBar` (value)
