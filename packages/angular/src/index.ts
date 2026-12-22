import {
	computed,
	Directive,
	effect,
	inject,
	input,
	numberAttribute,
	output,
	signal,
	untracked,
	type InputSignal,
	type Signal,
} from '@angular/core'
import type { ChangeDetails, StateOf } from '@ui-sdk/core'
import { usePart, usePrimitive, type PrimitiveHandle } from '@ui-sdk/angular/primitive'
import {
	table,
	type CellEdit,
	type CellFormat,
	type CellFormulas,
	type FlatRow,
	type TableApi,
	type TableChangeDetails,
	type TableCommitDetails,
	type TableEditDetails,
	type TableEditReason,
	type TableHistoryOptions,
	type TableLoadMoreDetails,
	type TableOptions,
	type TableReason,
} from '@ui-sdk-table/core'
import { renderBeforeNextKey } from './render.js'
import { bareIsTrue, emitChange, optionalBoolean, optionalNumber } from './bindings.js'

/** What the callback of an option gets first: the new value of a state, or the value at the end of a drag. */
type ValueOf<Name extends keyof TableOptions> =
	NonNullable<TableOptions[Name]> extends (value: infer Value, details: never) => void
		? Value
		: never
type Value<Key extends string> = ValueOf<`on${Capitalize<Key>}Change` & keyof TableOptions>

/** What a `(before…Change)` output emits: the new value, why it changes, and `cancel()` to keep the value of now. */
export type TableChange<Value> = TableChangeDetails & { value: Value }
/** What `(beforeCellFormulasChange)` emits: a formula that a person entered has the reason of the edit. */
export type TableFormulasChange = ChangeDetails<TableReason | TableEditReason> & {
	value: CellFormulas
}
/** What a `(…Commit)` output emits when a drag ends: the value, and what ended it. */
export type TableCommit<Value> = TableCommitDetails & { value: Value }
/** What `(cellEdit)` emits: the edits, why they came, and `cancel()` to refuse them. */
export type TableCellEdit<Row = unknown> = TableEditDetails & { value: readonly CellEdit<Row>[] }

export type TableBodyState<Row = unknown> = Omit<StateOf<typeof table, 'body'>, 'rows'> & {
	rows: readonly FlatRow<Row>[]
}

// Slots of the core with explicit props lose the type of their state.
export type TableRowState = {
	selected: boolean
	expanded: boolean
	expandable: boolean
	level: number
}
export type TableCellState = {
	format: CellFormat | undefined
	totalFormats: ReturnType<TableApi['totalFormatsAt']>
	editing: boolean
	checking: boolean
	error: string | undefined
	fillHandle: boolean
	formula: string | undefined
}

/**
 * The table, for a `table`. It owns the state, and the parts inside find it. Each
 * option of the table is an input, and each state is one for `[( )]`.
 */
@Directive({ selector: '[uiTable]', exportAs: 'uiTable' })
export class TableRoot<Row = any> {
	/** Logs every change of the state with its reason. */
	readonly debug = input(undefined, { transform: optionalBoolean })
	/**
	 * The rows of the table. Each row needs a stable id (see `getRowId`). The table never
	 * changes or copies a row.
	 */
	readonly rows: InputSignal<TableOptions<Row>['rows']> = input()
	/** The columns, in the order of the definitions. A column with `columns` is a header group. */
	readonly columns: InputSignal<TableOptions<Row>['columns']> = input()
	/**
	 * A stable id for a row. Without it, the `id` property of the row is used. It must
	 * give the same id for the same row: the table reads it with new rows only.
	 */
	readonly getRowId: InputSignal<TableOptions<Row>['getRowId']> = input()
	/**
	 * The child rows of a row. With it, the table is a tree. Pass the same function while
	 * the tree is the same: a new function builds every row again, as new `rows` do.
	 */
	readonly getChildren: InputSignal<TableOptions<Row>['getChildren']> = input()
	/**
	 * The locale of the texts that the table writes: numbers, dates, the search without
	 * case, and the signs of a formula that a person types. Without it, the formats use
	 * `en-US`. A format whose `formatOptions` has a `locale` keeps its own.
	 */
	readonly locale: InputSignal<TableOptions<Row>['locale']> = input()
	/**
	 * How the search matches. `'contains'` (the default): the text of a cell holds the
	 * search, without case. `'fuzzy'`: the letters of the search are in the text in order.
	 */
	readonly searchMode: InputSignal<TableOptions<Row>['searchMode']> = input()
	/**
	 * With `searchMode: 'fuzzy'`, the score that a match must pass, from 0 to 1. Defaults
	 * to 0: every match in order passes.
	 */
	readonly fuzzyThreshold = input(undefined, { transform: optionalNumber })
	/** Also sort the tree children of each row. Defaults to true. */
	readonly sortChildren = input(undefined, { transform: optionalBoolean })
	/**
	 * Which rows go into groups. A row that it refuses stays out of every group and comes
	 * first, before the groups.
	 */
	readonly canGroup: InputSignal<TableOptions<Row>['canGroup']> = input()
	/** Row selection. Without it, rows cannot be selected. */
	readonly selection: InputSignal<TableOptions<Row>['selection']> = input()
	/** Which rows can be selected. A row that it refuses has no selection, and `select` throws for it. */
	readonly canSelect: InputSignal<TableOptions<Row>['canSelect']> = input()
	/** Whether a person can resize columns. A column can say otherwise. Defaults to false. */
	readonly resizable = input(undefined, { transform: optionalBoolean })
	/** Whether a person can move columns. A column can say otherwise. Defaults to false. */
	readonly reorderable = input(undefined, { transform: optionalBoolean })
	/** The smallest width of a column that has no `minWidth`, in pixels. Defaults to 48. */
	readonly columnMinWidth = input(undefined, { transform: optionalNumber })
	/** The largest width of a column that has no `maxWidth`, in pixels. Without it, no limit. */
	readonly columnMaxWidth = input(undefined, { transform: optionalNumber })
	/** Texts of the table in another language, or with other words. */
	readonly messages: InputSignal<TableOptions<Row>['messages']> = input()
	/** Gives the actions of the table to code outside it. Create one with `createTableController()`. */
	readonly controller: InputSignal<TableOptions<Row>['controller']> = input()
	/**
	 * Whether a press on a header can add its column to the sort. `'none'`: one column at
	 * a time, and a modifier key changes nothing. `'modifier'` (the default): a press with
	 * Shift, Control or Command adds the column. `'always'`: each press adds the column.
	 * Enter on a header follows the same rule. A `sort` that the owner sets is never cut
	 * to the mode.
	 */
	readonly multiSort: InputSignal<TableOptions<Row>['multiSort']> = input()
	/**
	 * Whether the table keeps a sort once it has one. With it, a press on the only column
	 * of the sort turns the order, ascending and descending, and never takes the sort
	 * away. Without it, the third press does. Defaults to false. It does not sort a table
	 * that starts without a sort; give `defaultSort` for that.
	 */
	readonly alwaysSorted = input(undefined, { transform: optionalBoolean })
	/**
	 * How long the typing in a search field must pause before the table filters, in
	 * milliseconds, for a text from `inputSearch`. Defaults to 200. With 0, each text
	 * filters at once.
	 */
	readonly searchDebounce = input(undefined, { transform: optionalNumber })
	/**
	 * Whether a group row shows the total of each column in a cell under that column, as
	 * the footer does. The label of the group then covers the columns before the first
	 * total. It applies while a column in view has an `aggregate`; without one, and with
	 * `false`, a group row is one cell as wide as the table. Defaults to true.
	 */
	readonly groupTotals = input(undefined, { transform: optionalBoolean })
	/**
	 * Totals as the owner of the rows knows them. The footer, the group rows, `getTotals`
	 * and the totals of an export show them in place of what the rows of the table give.
	 * For rows from a server: the table has one page of them, and its own totals are of
	 * that page.
	 */
	readonly totals: InputSignal<TableOptions<Row>['totals']> = input()
	/** The sort: the columns in the order in which they sort. Bind it to control the sort. */
	readonly sort: InputSignal<TableOptions<Row>['sort']> = input()
	/** The `sort` that the table starts with, while `sort` is not bound. */
	readonly defaultSort: InputSignal<TableOptions<Row>['defaultSort']> = input()
	/** The search and the filter of each column. Bind it to control the filter. */
	readonly filter: InputSignal<TableOptions<Row>['filter']> = input()
	/** The `filter` that the table starts with, while `filter` is not bound. */
	readonly defaultFilter: InputSignal<TableOptions<Row>['defaultFilter']> = input()
	/** The ids of the columns that group the rows, outermost first. Bind it to control the groups. */
	readonly groupBy: InputSignal<TableOptions<Row>['groupBy']> = input()
	/** The `groupBy` that the table starts with, while `groupBy` is not bound. */
	readonly defaultGroupBy: InputSignal<TableOptions<Row>['defaultGroupBy']> = input()
	/** With a page, the table shows one page of rows. Without it, all rows. */
	readonly page: InputSignal<TableOptions<Row>['page']> = input()
	/** The `page` that the table starts with, while `page` is not bound. */
	readonly defaultPage: InputSignal<TableOptions<Row>['defaultPage']> = input()
	/** The ids of the expanded tree rows and groups. */
	readonly expanded: InputSignal<TableOptions<Row>['expanded']> = input()
	/** The `expanded` that the table starts with, while `expanded` is not bound. */
	readonly defaultExpanded: InputSignal<TableOptions<Row>['defaultExpanded']> = input()
	/** The ids of the selected rows. */
	readonly selected: InputSignal<TableOptions<Row>['selected']> = input()
	/** The `selected` that the table starts with, while `selected` is not bound. */
	readonly defaultSelected: InputSignal<TableOptions<Row>['defaultSelected']> = input()
	/** Columns with `false` are hidden. The id of a header group hides all its columns. */
	readonly columnVisibility: InputSignal<TableOptions<Row>['columnVisibility']> = input()
	/** The `columnVisibility` that the table starts with, while `columnVisibility` is not bound. */
	readonly defaultColumnVisibility: InputSignal<TableOptions<Row>['defaultColumnVisibility']> =
		input()
	/** Column ids in display order. Columns that are not listed come after, in definition order. */
	readonly columnOrder: InputSignal<TableOptions<Row>['columnOrder']> = input()
	/** The `columnOrder` that the table starts with, while `columnOrder` is not bound. */
	readonly defaultColumnOrder: InputSignal<TableOptions<Row>['defaultColumnOrder']> = input()
	/**
	 * Column widths in pixels, by column id. A column without an entry has the width of
	 * its definition.
	 */
	readonly columnWidths: InputSignal<TableOptions<Row>['columnWidths']> = input()
	/** The `columnWidths` that the table starts with, while `columnWidths` is not bound. */
	readonly defaultColumnWidths: InputSignal<TableOptions<Row>['defaultColumnWidths']> = input()
	/** The columns that stay at the start or the end edge while the rest scrolls. */
	readonly columnPinning: InputSignal<TableOptions<Row>['columnPinning']> = input()
	/** The `columnPinning` that the table starts with, while `columnPinning` is not bound. */
	readonly defaultColumnPinning: InputSignal<TableOptions<Row>['defaultColumnPinning']> = input()
	/**
	 * Render only the rows near the scroll frame, with a spacer for the rest. The frame is
	 * the nearest parent that scrolls, or the page. Defaults to false.
	 */
	readonly rowWindow = input(undefined, { transform: optionalBoolean })
	/**
	 * One height for every row, in pixels. Without it, the row window measures each row.
	 * With `hasDetail` it measures too, because a detail row has a height of its own, and
	 * this height is what a row counts with before.
	 */
	readonly rowHeight = input(undefined, { transform: optionalNumber })
	/** The height of a row that the row window did not measure yet, in pixels. Defaults to 36. */
	readonly estimatedRowHeight = input(undefined, { transform: optionalNumber })
	/** How many rows more than the frame shows the row window renders on each side. Defaults to 8. */
	readonly overscan = input(undefined, { transform: optionalNumber })
	/**
	 * Render only the columns near the scroll frame, with a spacer cell in each row for
	 * the rest. Pinned columns and columns that lead the table are always rendered. Every
	 * column then has a width: a column without one is 150 pixels wide, so the style gives
	 * the table `table-layout: fixed` and `inline-size: var(--table-width)`. The frame is
	 * the nearest parent that scrolls sideways, or the page. Defaults to false.
	 */
	readonly columnWindow = input(undefined, { transform: optionalBoolean })
	/** Whether the header rows stay at the top of the scroll frame. Defaults to false. */
	readonly stickyHeader = input(undefined, { transform: optionalBoolean })
	/** Whether the footer row stays at the bottom of the scroll frame. Defaults to false. */
	readonly stickyFooter = input(undefined, { transform: optionalBoolean })
	/**
	 * Which rows have a detail row: one wide row under the row, which opens and closes as
	 * a tree row does. Pass the same function while its answers are the same: a new
	 * function makes the table list its rows again.
	 */
	readonly hasDetail: InputSignal<TableOptions<Row>['hasDetail']> = input()
	/**
	 * The rows that stay at the top or the bottom edge. A filter or a page does not hide
	 * them. The totals are of the rows that pass the filter, so a pinned row that the
	 * filter refuses is in view and not in the totals. A row with child rows cannot be
	 * pinned.
	 */
	readonly rowPinning: InputSignal<TableOptions<Row>['rowPinning']> = input()
	/** The `rowPinning` that the table starts with, while `rowPinning` is not bound. */
	readonly defaultRowPinning: InputSignal<TableOptions<Row>['defaultRowPinning']> = input()
	/**
	 * The function of the total of a column where a person chose one, by column id: `sum`,
	 * `mean`, `min`, `max`, `count`, `uniqueCount` or `first`. An entry wins over the
	 * `aggregate` of the column, and `null` takes the total of the column away. The
	 * footer, the group rows, `getTotals` and an export all follow it. With `totals` of
	 * the owner, the owner hears the change and gives the number of the chosen function.
	 */
	readonly columnAggregates: InputSignal<TableOptions<Row>['columnAggregates']> = input()
	/** The `columnAggregates` that the table starts with, while `columnAggregates` is not bound. */
	readonly defaultColumnAggregates: InputSignal<TableOptions<Row>['defaultColumnAggregates']> =
		input()
	/**
	 * The formats of cells and of whole columns: how a value becomes text and how the cell
	 * looks, by row id and column id. A property of a cell wins over the same property of
	 * its column, and both win over the `format` of the column definition. The looks reach
	 * a cell as `data-align`, `data-bold`, `data-italic`, `data-color` and `data-fill`,
	 * and the style of the app gives them a meaning. The value is reported whole and
	 * shares what did not change, so an owner saves it as it is. Colour alone must not
	 * carry a meaning: a screen reader says the text of a cell, not its looks.
	 */
	readonly cellFormats: InputSignal<TableOptions<Row>['cellFormats']> = input()
	/** The `cellFormats` that the table starts with, while `cellFormats` is not bound. */
	readonly defaultCellFormats: InputSignal<TableOptions<Row>['defaultCellFormats']> = input()
	/**
	 * Turns formulas on: the value of `createFormulaEngine()` of the entry
	 * `@ui-sdk-table/core/formulas`. Pass one engine for the life of the table; a new
	 * engine at each render computes every formula again.
	 */
	readonly formulas: InputSignal<TableOptions<Row>['formulas']> = input()
	/**
	 * The formulas of the table, as data of the owner, in the stored form. `columns` makes
	 * a column computed: each row gets the value of the formula, also a row that comes
	 * later, and its cells cannot be edited. A formula that cannot be read, or column
	 * formulas that read each other in a circle, show an error in every row. Read only
	 * with `formulas`.
	 */
	readonly cellFormulas: InputSignal<TableOptions<Row>['cellFormulas']> = input()
	/** The `cellFormulas` that the table starts with, while `cellFormulas` is not bound. */
	readonly defaultCellFormulas: InputSignal<TableOptions<Row>['defaultCellFormulas']> = input()
	/**
	 * The names that `color` and `fill` of a cell format can have, such as `['red',
	 * 'amber', 'green']`. The table writes a name into `data-color` or `data-fill`, and
	 * the style of the app maps it to its own colours for light and dark. Without the
	 * option, a format can carry no colour.
	 */
	readonly formatColors: InputSignal<TableOptions<Row>['formatColors']> = input()
	/**
	 * The rules of a data sheet. In the editor, Enter saves and moves down (with Shift
	 * up), and an arrow key saves and moves when a character opened the editor. Inside a
	 * selected range, Enter and Tab walk the range and Tab on a cell stays in it; without
	 * a range, Tab on a cell leaves the table as before. Delete and Backspace empty the
	 * selected cells, a cut empties them too, and a paste repeats a block that fits the
	 * range a whole number of times. It is also a preset: `editable`, `cellSelection` and
	 * `history` are on unless one of them is set to false. Defaults to false.
	 */
	readonly sheet = input(undefined, { transform: optionalBoolean })
	/**
	 * Undo and redo for cell values: Control or Command with Z, and with Shift+Z or Y, on
	 * a cell, and `undo` and `redo` of the controller. A step is one report of
	 * `onCellEdit` that no listener refused. An undo reports the old values through
	 * `onCellEdit` with the reason `undo`, without `parse` and without the schema, and the
	 * owner of the rows puts them in. Rows need stable ids for it. With `manualPage`, a
	 * change of the page, the sort or the filter empties the history. Pass limits in place
	 * of `true` to change them. Defaults to the `sheet` option.
	 */
	readonly history = input(undefined, { transform: bareIsTrue<TableHistoryOptions> })
	/**
	 * The fill handle: a small part at the corner of the selected cells that a person
	 * drags to fill more cells, and with `sheet` the keys Control+D (fill down) and
	 * Control+R (fill forward). `'vertical'` and `'horizontal'` let a fill go along one
	 * axis only. Needs cell selection. Defaults to the `sheet` option.
	 */
	readonly fillHandle = input(undefined, { transform: bareIsTrue<'vertical' | 'horizontal'> })
	/**
	 * Whether a person can edit cells. A column can say otherwise. Defaults to the `sheet`
	 * option, else to `entry`.
	 */
	readonly editable = input(undefined, { transform: optionalBoolean })
	/**
	 * A mode for entering data, which an app can turn on and off, for example with an Edit
	 * button. While it is on, cells can be edited unless `editable` is false or a column
	 * says otherwise, one plain press on a cell opens its editor, and Tab and Shift+Tab on
	 * a cell and in the editor go to the next and the previous cell that can be edited,
	 * across the rows. From the last such cell Tab leaves the table, and from the first
	 * Shift+Tab. Inside a selected range of more than one cell, Tab keeps the rule of the
	 * range. Defaults to false.
	 */
	readonly entry = input(undefined, { transform: optionalBoolean })
	/**
	 * Whether a person can select a range of cells, to copy it or to paste into it.
	 * Defaults to the `sheet` option.
	 */
	readonly cellSelection = input(undefined, { transform: optionalBoolean })
	/**
	 * A row of letters above the header rows, as a spreadsheet has: A, B, C, then AA. It
	 * is the place where a person selects whole columns, as the row numbers of
	 * `rowNumberColumn()` are for whole rows: a press on a letter selects the cells of its
	 * column, with Shift the columns from the active cell to it, and a drag over letters
	 * selects those columns. Space on a letter selects its column, and Shift with an arrow
	 * takes the next columns. The cell above the row numbers selects every cell. A column
	 * that leads the table has an empty letter cell that selects nothing. A letter is the
	 * place of the column among the columns in view. The row is grid row 0: it counts in
	 * `aria-rowindex`, `aria-rowcount` and the rows of `cellRange`, and it sticks with
	 * `stickyHeader`. An export does not hold it. Selecting needs `cellSelection`; this
	 * option is not part of `sheet`. Defaults to false.
	 */
	readonly columnLetters = input(undefined, { transform: optionalBoolean })
	/**
	 * The selected range of cells, from the cell where it started to the cell it reaches,
	 * or `null`. A cell is a place in the grid: `row` counts the header rows first, as
	 * `aria-rowindex` does, from 0. A range holds body rows only. It goes away when other
	 * rows or columns come to its places.
	 */
	readonly cellRange: InputSignal<TableOptions<Row>['cellRange']> = input()
	/** The `cellRange` that the table starts with, while `cellRange` is not bound. */
	readonly defaultCellRange: InputSignal<TableOptions<Row>['defaultCellRange']> = input()
	/**
	 * The pick mode, for a field that writes a formula: while it is on, a press or a drag
	 * on cells of the body picks them, and a press on a letter of `columnLetters` picks
	 * its column. A pick changes nothing else: the active cell, the selected cells, an
	 * open editor, focus and the caret of a field stay. The picked cells go to
	 * `pickedCells` and show `data-picked`. An app turns it on and off, for example while
	 * the text of its field starts with `=`, and puts the address of the pick
	 * (`getRangeAddress`) into the text. The root shows `data-pick`. Defaults to false.
	 */
	readonly pickCells = input(undefined, { transform: optionalBoolean })
	/**
	 * The cells of the last pick, as places in the grid like `cellRange`, or `null`. It
	 * goes back to `null` when `pickCells` goes off.
	 */
	readonly pickedCells: InputSignal<TableOptions<Row>['pickedCells']> = input()
	/** The `pickedCells` that the table starts with, while `pickedCells` is not bound. */
	readonly defaultPickedCells: InputSignal<TableOptions<Row>['defaultPickedCells']> = input()
	/**
	 * The rows come from a server in sort order. The table does not sort them. The `sort`
	 * state still changes, so the caller knows what to ask for.
	 */
	readonly manualSort = input(undefined, { transform: optionalBoolean })
	/**
	 * The rows come from a server with the search and the column filters applied. The
	 * table does not filter them. Facets and totals are of the rows that the table has;
	 * give `facets` for the choices of every row, and `totals` for the totals of every
	 * row.
	 */
	readonly manualFilter = input(undefined, { transform: optionalBoolean })
	/**
	 * The facets of columns as the owner of the rows knows them, by column id. `getFacets`
	 * answers with them in place of what the rows of the table hold. A server that filters
	 * knows every value of a column; the rows that it sends hold only the values that
	 * pass.
	 */
	readonly facets: InputSignal<TableOptions<Row>['facets']> = input()
	/**
	 * The rows are one page from a server. The table shows them all, and the pages come
	 * from `rowCount`. Every other feature works on the rows that the table has: an
	 * export, the totals and "select all" are of this page. Give `totals` for the totals
	 * that the server knows.
	 */
	readonly manualPage = input(undefined, { transform: optionalBoolean })
	/**
	 * How many rows the server has after its filter, for `manualPage`. Without it, a full
	 * page has a next page and a page that is not full is the last. An empty page after
	 * the first then sends the table one page back, so keep the rows of the page before,
	 * or set `loading`, while a page loads. `lastPage` needs the count.
	 */
	readonly rowCount = input(undefined, { transform: optionalNumber })
	/**
	 * Whether new rows are on their way. The table says so to assistive technology and
	 * keeps its rows.
	 */
	readonly loading = input(undefined, { transform: optionalBoolean })
	/**
	 * Whether the server has more rows after the ones in `rows`. Give it to load rows
	 * while the person scrolls: when the end of the rows comes within one frame of the
	 * scroll frame, the table runs `onLoadMore`. Append the rows that come, and set
	 * `loading` while they load. A new sort, filter or grouping scrolls the frame up to
	 * the top of the table: replace the rows then. While it is true, `aria-rowcount` is
	 * -1, a count that is not known. As with `manualPage`, a formula cannot name a cell,
	 * and a new sort or filter empties the history. Not together with `manualPage` or a
	 * `page`: a page shows a part of the rows that came, so its end is always near.
	 */
	readonly hasMore = input(undefined, { transform: optionalBoolean })

	/** The new `sort`, after a change that was not canceled. `[(sort)]` listens to it. */
	readonly sortChange = output<Value<'sort'>>()
	/** Runs before `sort` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeSortChange = output<TableChange<Value<'sort'>>>()
	/** The new `filter`, after a change that was not canceled. `[(filter)]` listens to it. */
	readonly filterChange = output<Value<'filter'>>()
	/** Runs before `filter` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeFilterChange = output<TableChange<Value<'filter'>>>()
	/** The new `groupBy`, after a change that was not canceled. `[(groupBy)]` listens to it. */
	readonly groupByChange = output<Value<'groupBy'>>()
	/** Runs before `groupBy` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeGroupByChange = output<TableChange<Value<'groupBy'>>>()
	/** The new `page`, after a change that was not canceled. `[(page)]` listens to it. */
	readonly pageChange = output<Value<'page'>>()
	/** Runs before `page` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforePageChange = output<TableChange<Value<'page'>>>()
	/** The new `expanded`, after a change that was not canceled. `[(expanded)]` listens to it. */
	readonly expandedChange = output<Value<'expanded'>>()
	/** Runs before `expanded` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeExpandedChange = output<TableChange<Value<'expanded'>>>()
	/** The new `selected`, after a change that was not canceled. `[(selected)]` listens to it. */
	readonly selectedChange = output<Value<'selected'>>()
	/** Runs before `selected` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeSelectedChange = output<TableChange<Value<'selected'>>>()
	/** The new `columnVisibility`, after a change that was not canceled. `[(columnVisibility)]` listens to it. */
	readonly columnVisibilityChange = output<Value<'columnVisibility'>>()
	/** Runs before `columnVisibility` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeColumnVisibilityChange = output<TableChange<Value<'columnVisibility'>>>()
	/** The new `columnOrder`, after a change that was not canceled. `[(columnOrder)]` listens to it. */
	readonly columnOrderChange = output<Value<'columnOrder'>>()
	/** Runs before `columnOrder` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeColumnOrderChange = output<TableChange<Value<'columnOrder'>>>()
	/** The new `columnWidths`, after a change that was not canceled. `[(columnWidths)]` listens to it. */
	readonly columnWidthsChange = output<Value<'columnWidths'>>()
	/** Runs before `columnWidths` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeColumnWidthsChange = output<TableChange<Value<'columnWidths'>>>()
	/** Runs once when a resize ends: on release of the handle, and after each key. */
	readonly columnWidthsCommit = output<TableCommit<ValueOf<'onColumnWidthsCommit'>>>()
	/** The new `columnPinning`, after a change that was not canceled. `[(columnPinning)]` listens to it. */
	readonly columnPinningChange = output<Value<'columnPinning'>>()
	/** Runs before `columnPinning` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeColumnPinningChange = output<TableChange<Value<'columnPinning'>>>()
	/** The new `rowPinning`, after a change that was not canceled. `[(rowPinning)]` listens to it. */
	readonly rowPinningChange = output<Value<'rowPinning'>>()
	/** Runs before `rowPinning` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeRowPinningChange = output<TableChange<Value<'rowPinning'>>>()
	/** The new `columnAggregates`, after a change that was not canceled. `[(columnAggregates)]` listens to it. */
	readonly columnAggregatesChange = output<Value<'columnAggregates'>>()
	/** Runs before `columnAggregates` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeColumnAggregatesChange = output<TableChange<Value<'columnAggregates'>>>()
	/** The new `cellFormats`, after a change that was not canceled. `[(cellFormats)]` listens to it. */
	readonly cellFormatsChange = output<Value<'cellFormats'>>()
	/** Runs before `cellFormats` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeCellFormatsChange = output<TableChange<Value<'cellFormats'>>>()
	/** The new `cellFormulas`, after a change that was not canceled. `[(cellFormulas)]` listens to it. */
	readonly cellFormulasChange = output<Value<'cellFormulas'>>()
	/** Runs before `cellFormulas` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeCellFormulasChange = output<TableFormulasChange>()
	/**
	 * Runs when cells got new values: one cell from the editor or from `editCell`,
	 * many cells from a paste. `$event.value` holds the edits. The table does not
	 * change the rows: put the values into your rows and pass the new rows, which
	 * `applyEdits` does for plain rows. `$event.cancel()` refuses the edit.
	 */
	readonly cellEdit = output<TableCellEdit<Row>>()
	/** The new `cellRange`, after a change that was not canceled. `[(cellRange)]` listens to it. */
	readonly cellRangeChange = output<Value<'cellRange'>>()
	/** Runs before `cellRange` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforeCellRangeChange = output<TableChange<Value<'cellRange'>>>()
	/** Runs once when a drag that changed the range ends. */
	readonly cellRangeCommit = output<TableCommit<ValueOf<'onCellRangeCommit'>>>()
	/** The new `pickedCells`, after a change that was not canceled. `[(pickedCells)]` listens to it. */
	readonly pickedCellsChange = output<Value<'pickedCells'>>()
	/** Runs before `pickedCells` changes. `$event.value` is the new value, `$event.reason` says why, and `$event.cancel()` keeps the value of now. */
	readonly beforePickedCellsChange = output<TableChange<Value<'pickedCells'>>>()
	/** Runs once when a drag that changed the pick ends. */
	readonly pickedCellsCommit = output<TableCommit<ValueOf<'onPickedCellsCommit'>>>()
	/**
	 * Runs when the end of the rows comes near the scroll frame while `hasMore`
	 * is true and `loading` is not. Load the rows after the cursor that you hold
	 * and append them. After a load that failed or brought no rows, `loadMore()`
	 * of the controller asks again.
	 */
	readonly loadMore = output<TableLoadMoreDetails>()

	/** The primitive: `handle.api` has the methods of the table, `handle.instance` its state. */
	readonly handle: PrimitiveHandle<typeof table> = usePrimitive(
		table,
		// The primitive erases the type of the rows; the inputs and outputs keep it.
		() =>
			({
				debug: this.debug(),
				rows: this.rows(),
				columns: this.columns(),
				getRowId: this.getRowId(),
				getChildren: this.getChildren(),
				locale: this.locale(),
				searchMode: this.searchMode(),
				fuzzyThreshold: this.fuzzyThreshold(),
				sortChildren: this.sortChildren(),
				canGroup: this.canGroup(),
				selection: this.selection(),
				canSelect: this.canSelect(),
				resizable: this.resizable(),
				reorderable: this.reorderable(),
				columnMinWidth: this.columnMinWidth(),
				columnMaxWidth: this.columnMaxWidth(),
				messages: this.messages(),
				controller: this.controller(),
				multiSort: this.multiSort(),
				alwaysSorted: this.alwaysSorted(),
				searchDebounce: this.searchDebounce(),
				groupTotals: this.groupTotals(),
				totals: this.totals(),
				sort: this.sort(),
				defaultSort: this.defaultSort(),
				filter: this.filter(),
				defaultFilter: this.defaultFilter(),
				groupBy: this.groupBy(),
				defaultGroupBy: this.defaultGroupBy(),
				page: this.page(),
				defaultPage: this.defaultPage(),
				expanded: this.expanded(),
				defaultExpanded: this.defaultExpanded(),
				selected: this.selected(),
				defaultSelected: this.defaultSelected(),
				columnVisibility: this.columnVisibility(),
				defaultColumnVisibility: this.defaultColumnVisibility(),
				columnOrder: this.columnOrder(),
				defaultColumnOrder: this.defaultColumnOrder(),
				columnWidths: this.columnWidths(),
				defaultColumnWidths: this.defaultColumnWidths(),
				columnPinning: this.columnPinning(),
				defaultColumnPinning: this.defaultColumnPinning(),
				rowWindow: this.rowWindow(),
				rowHeight: this.rowHeight(),
				estimatedRowHeight: this.estimatedRowHeight(),
				overscan: this.overscan(),
				columnWindow: this.columnWindow(),
				stickyHeader: this.stickyHeader(),
				stickyFooter: this.stickyFooter(),
				hasDetail: this.hasDetail(),
				rowPinning: this.rowPinning(),
				defaultRowPinning: this.defaultRowPinning(),
				columnAggregates: this.columnAggregates(),
				defaultColumnAggregates: this.defaultColumnAggregates(),
				cellFormats: this.cellFormats(),
				defaultCellFormats: this.defaultCellFormats(),
				formulas: this.formulas(),
				cellFormulas: this.cellFormulas(),
				defaultCellFormulas: this.defaultCellFormulas(),
				formatColors: this.formatColors(),
				sheet: this.sheet(),
				history: this.history(),
				fillHandle: this.fillHandle(),
				editable: this.editable(),
				entry: this.entry(),
				cellSelection: this.cellSelection(),
				columnLetters: this.columnLetters(),
				cellRange: this.cellRange(),
				defaultCellRange: this.defaultCellRange(),
				pickCells: this.pickCells(),
				pickedCells: this.pickedCells(),
				defaultPickedCells: this.defaultPickedCells(),
				manualSort: this.manualSort(),
				manualFilter: this.manualFilter(),
				facets: this.facets(),
				manualPage: this.manualPage(),
				rowCount: this.rowCount(),
				loading: this.loading(),
				hasMore: this.hasMore(),
				onSortChange: emitChange(this.beforeSortChange, this.sortChange),
				onFilterChange: emitChange(this.beforeFilterChange, this.filterChange),
				onGroupByChange: emitChange(this.beforeGroupByChange, this.groupByChange),
				onPageChange: emitChange(this.beforePageChange, this.pageChange),
				onExpandedChange: emitChange(this.beforeExpandedChange, this.expandedChange),
				onSelectedChange: emitChange(this.beforeSelectedChange, this.selectedChange),
				onColumnVisibilityChange: emitChange(
					this.beforeColumnVisibilityChange,
					this.columnVisibilityChange,
				),
				onColumnOrderChange: emitChange(this.beforeColumnOrderChange, this.columnOrderChange),
				onColumnWidthsChange: emitChange(this.beforeColumnWidthsChange, this.columnWidthsChange),
				onColumnWidthsCommit: (value, details) =>
					this.columnWidthsCommit.emit({ ...details, value }),
				onColumnPinningChange: emitChange(this.beforeColumnPinningChange, this.columnPinningChange),
				onRowPinningChange: emitChange(this.beforeRowPinningChange, this.rowPinningChange),
				onColumnAggregatesChange: emitChange(
					this.beforeColumnAggregatesChange,
					this.columnAggregatesChange,
				),
				onCellFormatsChange: emitChange(this.beforeCellFormatsChange, this.cellFormatsChange),
				onCellFormulasChange: emitChange(this.beforeCellFormulasChange, this.cellFormulasChange),
				onCellEdit: (edits, details) =>
					this.cellEdit.emit(Object.assign(details, { value: edits })),
				onCellRangeChange: emitChange(this.beforeCellRangeChange, this.cellRangeChange),
				onCellRangeCommit: (value, details) => this.cellRangeCommit.emit({ ...details, value }),
				onPickedCellsChange: emitChange(this.beforePickedCellsChange, this.pickedCellsChange),
				onPickedCellsCommit: (value, details) => this.pickedCellsCommit.emit({ ...details, value }),
				onLoadMore: (details) => this.loadMore.emit(details),
			}) satisfies TableOptions<Row> & { debug?: boolean | undefined } as TableOptions,
	)
	/** The state of the table, as a signal. */
	readonly state: Signal<StateOf<typeof table, 'root'>> = usePart(this.handle, 'root').state

	readonly #changes = signal(0)
	/** The rows in view, in the order of the screen, and the count of the header rows, as a signal. */
	readonly body: Signal<TableBodyState<Row>> = computed(
		() => {
			this.#changes()
			const api = this.handle.api
			return {
				rows: api.rows() as readonly FlatRow<Row>[],
				headerRowCount: api.headerRowCount(),
			}
		},
		{ equal: (a, b) => a.rows === b.rows && a.headerRowCount === b.headerRowCount },
	)

	constructor() {
		effect((onCleanup) => {
			const instance = this.handle.instance
			const changed = () => untracked(() => this.#changes.update((count) => count + 1))
			onCleanup(instance.subscribe(changed))
			changed()
		})
		renderBeforeNextKey(this.handle)
	}
}

/** The head, for a `thead`. It holds the header rows. */
@Directive({ selector: '[uiTableHead]', exportAs: 'uiTableHead' })
export class TableHead {
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'head').state
}

/**
 * The body, for a `tbody`. It holds the rows. `state()` has the rows in view and
 * the count of the header rows; `body()` of the root gives the same with the
 * type of your rows.
 */
@Directive({ selector: '[uiTableBody]', exportAs: 'uiTableBody' })
export class TableBody {
	/** The state of the part, as a signal. */
	readonly state: Signal<TableBodyState<any>> = usePart(inject(TableRoot).handle, 'body').state
}

/** The foot, for a `tfoot`. It holds the footer row. */
@Directive({ selector: '[uiTableFoot]', exportAs: 'uiTableFoot' })
export class TableFoot {
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'foot').state
}

/** A `col`. It gives its column a width. */
@Directive({ selector: '[uiTableCol]', exportAs: 'uiTableCol' })
export class TableCol {
	/** The id of the column. */
	readonly value = input.required<string>()
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'col', () => ({
		value: this.value(),
	})).state
}

/** A header row, for a `tr` of the head. */
@Directive({ selector: '[uiTableHeaderRow]', exportAs: 'uiTableHeaderRow' })
export class TableHeaderRow {
	/** The key of the row. Give each header row its own, or only the last one sticks. */
	readonly value = input<string>()
	/** The place of the row in the grid, from 0, with the header rows first. */
	readonly index = input.required({ transform: numberAttribute })
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'header-row', () => ({
		value: this.value(),
		index: this.index(),
	})).state
}

/** A row that holds no data row: the footer row, or the row that says "no rows". */
@Directive({ selector: '[uiTablePlainRow]', exportAs: 'uiTablePlainRow' })
export class TablePlainRow {
	/** The place of the row in the grid, from 0, with the header rows first. */
	readonly index = input.required({ transform: numberAttribute })
	/** Marks the footer row, which can stick to the bottom. */
	readonly footer = input(undefined, { transform: optionalBoolean })
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'plain-row', () => ({
		index: this.index(),
		footer: this.footer(),
	})).state
}

/** A row that stands in for the rows that the row window does not render. */
@Directive({ selector: '[uiTableSpacer]', exportAs: 'uiTableSpacer' })
export class TableSpacer {
	/** The key of the gap. */
	readonly value = input.required<string>()
	/** The height of the rows that are not rendered, in pixels. */
	readonly size = input.required({ transform: numberAttribute })
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'spacer', () => ({
		value: this.value(),
		size: this.size(),
	})).state
}

/** A `col` that stands in for the columns that the column window does not render. */
@Directive({ selector: '[uiTableColSpacer]', exportAs: 'uiTableColSpacer' })
export class TableColSpacer {
	/** The key of the gap. */
	readonly value = input.required<string>()
	/** The width of the columns that are not rendered, in pixels. */
	readonly size = input.required({ transform: numberAttribute })
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'col-spacer', () => ({
		value: this.value(),
		size: this.size(),
	})).state
}

/** A cell that stands in for the cells in the columns that the column window does not render. */
@Directive({ selector: '[uiTableCellSpacer]', exportAs: 'uiTableCellSpacer' })
export class TableCellSpacer {
	/** The key of the gap. */
	readonly value = input.required<string>()
	/** The width of the columns that are not rendered, in pixels. */
	readonly size = input.required({ transform: numberAttribute })
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'cell-spacer', () => ({
		value: this.value(),
		size: this.size(),
	})).state
}

/** A row of the body, for a `tr`. */
@Directive({ selector: '[uiTableRow]', exportAs: 'uiTableRow' })
export class TableRow {
	/** The id of the row. */
	readonly value = input.required<string>()
	/** The place of the row in the grid, from 0, with the header rows first. */
	readonly index = input.required({ transform: numberAttribute })
	/** The state of the part, as a signal. */
	readonly state: Signal<TableRowState> = usePart(inject(TableRoot).handle, 'row', () => ({
		value: this.value(),
		index: this.index(),
	})).state as Signal<TableRowState>
}

/** A cell, for a `td`, or for a `th` that heads its row. */
@Directive({ selector: '[uiTableCell]', exportAs: 'uiTableCell' })
export class TableCell {
	/** The key of the cell, which no other cell of the table has. */
	readonly value = input.required<string>()
	/** The row of the cell in the grid, from 0, with the header rows first. */
	readonly row = input.required({ transform: numberAttribute })
	/** The column of the cell in the grid, from 0. */
	readonly col = input.required({ transform: numberAttribute })
	/** Whether the cell is a header of a column. */
	readonly header = input(undefined, { transform: optionalBoolean })
	/** How many columns the cell covers. */
	readonly colspan = input(undefined, { transform: optionalNumber })
	/** How many rows the cell covers. */
	readonly rowspan = input(undefined, { transform: optionalNumber })
	/** With the column window, how many columns of the markup a cell that spans covers. */
	readonly span = input(undefined, { transform: optionalNumber })
	/** The state of the part, as a signal. */
	readonly state: Signal<TableCellState> = usePart(inject(TableRoot).handle, 'cell', () => ({
		value: this.value(),
		row: this.row(),
		col: this.col(),
		header: this.header(),
		colspan: this.colspan(),
		rowspan: this.rowspan(),
		span: this.span(),
	})).state as Signal<TableCellState>
}

/** A header cell, for a `th`. It is a `uiTableCell` with a name of its own; set `header` on the header of a column. */
@Directive({ selector: '[uiTableHeaderCell]', exportAs: 'uiTableHeaderCell' })
export class TableHeaderCell extends TableCell {}

/** The text field of the cell that is edited, for an `input`. */
@Directive({ selector: '[uiTableEditor]', exportAs: 'uiTableEditor' })
export class TableEditor {
	/** The id of the cell that it edits. */
	readonly value = input.required<string>()
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'editor', () => ({
		value: this.value(),
	})).state
}

/** Why the text of the editor was refused, for a `span` beside the editor. */
@Directive({ selector: '[uiTableEditError]', exportAs: 'uiTableEditError' })
export class TableEditError {
	/** The id of the cell that is edited. */
	readonly value = input.required<string>()
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'edit-error', () => ({
		value: this.value(),
	})).state
}

/** The handle that a person drags to fill more cells, for a `span` in the cell that has it. */
@Directive({ selector: '[uiTableFillHandle]', exportAs: 'uiTableFillHandle' })
export class TableFillHandle {
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'fill-handle').state
}

/** The handle that changes the width of a column, for a `span` in its header cell. */
@Directive({ selector: '[uiTableResizer]', exportAs: 'uiTableResizer' })
export class TableResizer {
	/** The id of the column. */
	readonly value = input.required<string>()
	/** The state of the part, as a signal. */
	readonly state = usePart(inject(TableRoot).handle, 'resizer', () => ({
		value: this.value(),
	})).state
}

export { TableRoot as Table }
export { createTableController } from '@ui-sdk-table/core'
export type { ColumnDef, SortRule, TableChangeDetails, TableOptions } from '@ui-sdk-table/core'
