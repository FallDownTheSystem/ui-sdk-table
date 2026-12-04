import type { FormatName, FormatOptions } from '../format/types'
import type { FormulaError } from './errors'
import type { ColumnDef } from '../rows/types'

/**
 * Why a formula cannot be read, as data. The words come from the code that
 * shows the issue, so the engine holds no language. `at` is the place in the
 * text, counted from 0.
 */
export type FormulaIssue =
	| { code: 'empty' }
	| { code: 'tooLong'; limit: number }
	| { code: 'tooDeep'; at: number; limit: number }
	/** `found` is the text that cannot stand there, or `''` when the formula ends too soon. */
	| { code: 'syntax'; at: number; found: string }
	/** A decimal sign of another language, such as `1.5` where the decimal sign is `,`. */
	| { code: 'decimalSign'; at: number; expected: '.' | ',' }
	/** A sign between arguments that this language does not use. */
	| { code: 'separator'; at: number; expected: ',' | ';' }
	| { code: 'unknownFunction'; at: number; name: string; valid: readonly string[] }
	| { code: 'unknownColumn'; at: number; name: string; valid: readonly string[] }
	/** Two or more columns have this header; `valid` holds their ids. */
	| { code: 'sharedHeader'; at: number; name: string; valid: readonly string[] }
	/** A word that is no function, no column and no value. */
	| { code: 'unknownName'; at: number; name: string }
	| {
			code: 'arguments'
			at: number
			name: string
			min: number
			max: number
			even?: boolean
			odd?: boolean
			given: number
	  }
	/** A reference to another row, or a range, where only the own row can be read. */
	| { code: 'otherRow'; at: number; name: string }
	/** The formula of a column reads that column. */
	| { code: 'cycle'; at: number; name: string }
	/** An address of a row that the document does not hold. `rows` is how many it holds. */
	| { code: 'unknownCell'; at: number; name: string; rows: number }
	/** The formula would read its own cell, directly or through others. `cells` is the path, in addresses. */
	| { code: 'circle'; cells: readonly string[] }
	/** One change would read more cells than `limit`. */
	| { code: 'tooLarge'; reads: number; limit: number }
	/** The cell cannot hold a formula: its column has `allowFormula: false` or is computed, or it cannot be edited. */
	| { code: 'notHere'; column: string }
	/** A cell of a computed column takes a formula for the whole column, and no value. */
	| { code: 'columnCell'; column: string }
	/** The table has a part of the rows of a server (`manualPage`, `hasMore`), so no address names a row. */
	| { code: 'noDocument' }

export type FormulaIssueCode = FormulaIssue['code']

/**
 * The formulas of a table, held as data by the owner, as `cellFormats` is.
 * `columns` holds the formula of a computed column; `cells` the formula of
 * one cell, by row id and then column id. A formula is in the stored form:
 * the ids of the columns in brackets, `.` as the decimal sign and `,`
 * between arguments, the same in every locale.
 */
export type CellFormulas = {
	/** The formula of each computed column, by column id, in the stored form. */
	readonly columns?: Readonly<Record<string, string>>
	/** The formula of each cell, by row id and column id, in the stored form. */
	readonly cells?: Readonly<Record<string, Readonly<Record<string, string>>>>
}

/** A cell of the table, by ids. */
export type FormulaPlace = { rowId: string; columnId: string }

/** What a function works with, as a list of functions groups them. */
export type FormulaFunctionGroup = 'math' | 'condition' | 'lookup' | 'logic' | 'text' | 'date'

/** One argument of a function, for a hint that marks the argument at the caret. */
export type FormulaArgument = {
	/** Its name as `args` writes it, such as `number1` or `if not found`. */
	name: string
	/** Whether a call can leave it out. */
	optional: boolean
	/**
	 * Whether it repeats: the arguments with `repeats` come again as a group,
	 * as `range2, criterion2` of `COUNTIFS` do.
	 */
	repeats: boolean
}

export type FormulaFunctionInfo = {
	/** The name of the function, such as `SUM`. */
	name: string
	/** Its arguments as a person writes them, such as `number, ...`. */
	args: string
	/** One line that says what it gives. */
	help: string
	/** What it works with: `math`, `condition`, `lookup`, `logic`, `text` or `date`. */
	group: FormulaFunctionGroup
	/** Its arguments as a list, read from `args`. */
	arguments: readonly FormulaArgument[]
}

/**
 * A reference of a formula text: its place in the text, from `start` up to
 * `end`, and the cells that it names, from the first to the last. `columns`
 * is true for whole columns, such as `B:B`; `from` and `to` are then the
 * first and the last row of the document.
 */
export type FormulaReference = {
	start: number
	end: number
	/** The text of the reference, such as `B2:C5`. */
	text: string
	from: FormulaPlace
	to: FormulaPlace
	columns: boolean
}

/** Where a cell is in the references of a formula text: which reference holds it, and at which edges of its block. */
export type FormulaReferenceMark = {
	/** The place in the list of the first reference that holds the cell, so each reference gets one colour. */
	index: number
	/** The edges of the block of that reference that the cell is at: `top`, `bottom`, `left` and `right`, joined by spaces, or `''` inside it. */
	edges: string
}

/**
 * What the engine reads from a table. The table gives it; a test can give a
 * plain object. Every read is by id, and the numbers and letters of the
 * addresses are places in the document: the rows in the order the owner
 * passes them, and the columns in the order of their definition.
 */
export type FormulaSheet = {
	/** The columns as the owner defines them, with the formulas of the columns in place. */
	columns(): readonly ColumnDef[]
	/**
	 * The ids of the rows in the order of the document, children after their
	 * parent. The same array while the rows are the same: the engine keeps
	 * its maps for it.
	 */
	rowIds(): readonly string[]
	/** The row object of an id, or `undefined` for a row that is gone. */
	row(rowId: string): unknown
	/** The value of a cell now: what the table reported in this turn, else the row. */
	value(rowId: string, columnId: string): unknown
	/** The locale of the text that a person types and reads. */
	locale(): string | undefined
}

/** A formula as data of a column, with the columns that it reads and the format its value needs. */
export type FormulaColumn = {
	value: (row: unknown) => unknown
	/** The ids of the columns that the formula reads, directly. */
	reads: readonly string[]
	shows?: {
		format: FormatName
		formatOptions: FormatOptions
	}
}

/** A new formula for a column (a text) or none (`null`). */
export type ColumnFormulaPatch = { columnId: string; formula: string | null }
/** A new formula for a cell (a text) or none (`null`). */
export type CellFormulaPatch = { rowId: string; columnId: string; formula: string | null }

/** The columns with their formulas in place, and why a formula of a column does not run. */
export type FormulaColumns = {
	columns: readonly ColumnDef[]
	/** The issues of a column formula that gives an error in every row, by column id. */
	issues: ReadonlyMap<string, readonly FormulaIssue[]>
}

/** A cell that changed: a new value, or a formula that was set (a text) or taken away (`null`). */
export type FormulaChange = FormulaPlace & { value?: unknown; formula?: string | null }

/** A new value for a formula cell, and the value that the cell held before. */
export type FormulaResult = FormulaPlace & { value: unknown; previous: unknown }

/**
 * The rows of a table before and after the owner gave new ones, by id, and
 * the cells that the table reported since. Without `before`, every formula
 * of a cell is checked.
 */
export type FormulaRows = {
	before?: ReadonlyMap<string, { row: unknown }>
	after: ReadonlyMap<string, { row: unknown }>
	told: readonly (readonly { rowId: string; columnId: string; value: unknown }[])[]
}

/** One line of `getFormulaSummary`: a formula text of a column, how many cells hold it, and one of them. */
export type FormulaSummaryLine = {
	columnId: string
	/** The stored form, or the formula of the column for `ofColumn`. */
	formula: string
	cells: number
	/** A row whose cell holds it, for `getCellFormula`. `null` for a formula of a column. */
	rowId: string | null
	ofColumn: boolean
}

/** The formula of a cell, or of its column, as a formula bar and an agent read it. */
export type FormulaView = {
	rowId: string
	columnId: string
	/** The address of the cell, such as `D7`, or `''` for a column without a letter. */
	address: string
	/** The formula of the cell itself in the stored form, or `null` when it has none. */
	formula: string | null
	/** The formula as a person reads it, or the text that the field of a cell without one starts with. */
	text: string
	value: unknown
	error: FormulaError | null
	/** Whether the formula is the formula of the column. */
	ofColumn: boolean
}

/**
 * What a person typed into a cell that can hold a formula: a formula in the
 * stored form, a text to read as a value (`'=text` gives `=text`), or the
 * issues of a formula that cannot be read.
 */
export type FormulaEntry = { formula: string } | { text: string } | { issues: FormulaIssue[] }

/**
 * The cells of one report: the new formulas, and each formula cell that
 * follows, with its new value. A cell that got a formula is in `results`
 * with `formula`, also when its value stays.
 */
export type FormulaJoin = {
	formulas: CellFormulas
	results: (FormulaResult & { formula?: string })[]
}

/**
 * The formula engine, as the table knows it. The value of
 * `createFormulaEngine()` of the entry `@ui-sdk-table/core/formulas`, so a
 * table without formulas carries no engine.
 */
export type FormulaEngine = {
	/**
	 * Reads the text of a person (address form, in the signs of the locale of
	 * the sheet) or a stored formula, at a cell or for a column, into the
	 * stored form. Or the issues, as data.
	 */
	parse(
		text: string,
		at: FormulaPlace | { columnId: string },
		sheet: FormulaSheet,
	): { formula: string } | { issues: FormulaIssue[] }
	/** The text of a stored formula as a person reads it: addresses for a cell, headers for a column, in the signs of the locale. */
	print(formula: string, at: FormulaPlace | { columnId: string }, sheet: FormulaSheet): string
	/** The value function of a column formula. `columns` are the columns that it can read. */
	column(
		formula: string,
		columnId: string,
		columns: readonly ColumnDef[],
	): FormulaColumn | { issues: FormulaIssue[] }
	/** The value of a formula at a cell. Nothing is written. */
	evaluate(formula: string, at: FormulaPlace, sheet: FormulaSheet): unknown
	/**
	 * The formula cells that follow from changed cells, in an order in which
	 * each comes after the cells it reads, each with its new value. Only a
	 * value that differs from the value of now is in the list. `formulas` are
	 * the formulas after the change.
	 */
	follow(
		changes: readonly FormulaChange[],
		formulas: CellFormulas,
		sheet: FormulaSheet,
	): { results: FormulaResult[] } | { issues: FormulaIssue[] }
	/**
	 * The cells that a stored formula at a cell reads, directly, by ids: the
	 * cells of its own row, of other rows, and every cell of its ranges. An
	 * empty list for a formula that cannot be read.
	 */
	reads(formula: string, at: FormulaPlace, sheet: FormulaSheet): readonly FormulaPlace[]
	/** The functions, for a list of a person or an agent. */
	functions(): readonly FormulaFunctionInfo[]
	/**
	 * The formulas as a short list: each text of a column once, with how many
	 * cells hold it. It throws for a `limit` that is no whole number from 1 to 500.
	 */
	summary(formulas: CellFormulas, limit: unknown): { lines: FormulaSummaryLine[]; more: number }
	/**
	 * The value of a formula at a cell, as a person types it or in the
	 * stored form. Nothing is written. It throws with the words of the issue.
	 */
	evaluateText(text: unknown, at: FormulaPlace, sheet: FormulaSheet): unknown
	/**
	 * The columns of the owner with the formulas of the `columns` layer in
	 * place. The same columns come back when the layer has no formula for
	 * them, so no stage of the rows runs again.
	 */
	withColumns(columns: readonly ColumnDef[], layer: CellFormulas['columns']): FormulaColumns
	/** A circle that a new formula of a column would make with the other formulas of columns. */
	columnCircle(
		columnId: string,
		formula: string,
		columns: readonly ColumnDef[],
		layer: CellFormulas['columns'],
	): FormulaIssue | undefined
	/** New formulas with the changes put on; `now` itself when nothing changes. */
	setFormulas(
		now: CellFormulas,
		changes: { columns?: readonly ColumnFormulaPatch[]; cells?: readonly CellFormulaPatch[] },
	): CellFormulas
	/** Takes a change of formulas back, or puts it on again, in `now`. */
	revertFormulas(now: CellFormulas, from: CellFormulas, to: CellFormulas): CellFormulas
	/**
	 * A stored formula for another cell: a copy and a fill move each part
	 * without `$` as far as the cell moved, in the addresses of the
	 * document, and past the edge a part is `#REF!`. A cut keeps every cell
	 * that the formula read.
	 */
	move(
		formula: string,
		from: FormulaPlace,
		to: FormulaPlace,
		sheet: FormulaSheet,
		mode: 'copy' | 'cut',
	): string
	/** The words for an issue, in English. */
	describe(issue: FormulaIssue): string
	/** What the table says after `recalculate()`, in English. */
	recalculated(cells: number): string
	/** The words for an error value, in English: why a formula gives it. */
	errorText(code: FormulaError): string
	/**
	 * Reads what a person typed into a cell that can hold a formula: a text
	 * that starts with `=` and holds more is a formula. `undefined` for a
	 * text that is a plain value.
	 */
	entry(text: string, at: FormulaPlace, sheet: FormulaSheet): FormulaEntry | undefined
	/**
	 * The text that the field of a cell starts with: the formula as a person
	 * reads it, else the plain text, with `'` before a text that starts with
	 * `=`, so Enter on it changes nothing.
	 */
	field(formula: string | undefined, plain: string, at: FormulaPlace, sheet: FormulaSheet): string
	/**
	 * One report of cells: new values (`value`) and new formulas (`formula`, a
	 * text or `null`). A value over a formula cell takes its formula away.
	 * Gives the formulas after the report and every cell that follows, or the
	 * issue that refuses the whole report (a circle, too many reads).
	 */
	join(
		changes: readonly FormulaChange[],
		before: CellFormulas,
		sheet: FormulaSheet,
	): FormulaJoin | { issues: FormulaIssue[] }
	/**
	 * The formula cells whose value is not the value that their formula
	 * gives, after the owner gave new rows, or for every formula cell. A
	 * circle gives `#CYCLE!`. The issue `tooLarge` when the check would read
	 * too many cells: the cells stay as they are.
	 */
	recheck(
		rows: FormulaRows,
		formulas: CellFormulas,
		sheet: FormulaSheet,
	): { results: FormulaResult[] } | { issues: FormulaIssue[] }
	/** The number of a row in the document, from 1, or `undefined` for a row it does not hold. */
	rowNumber(rowId: string, sheet: FormulaSheet): number | undefined
	/** The address of a cell, such as `D7`, or `undefined` for a column without a letter or a row that is gone. */
	address(place: FormulaPlace, sheet: FormulaSheet): string | undefined
	/** The cell of an address such as `D7` or `$D$7`, or the issue. */
	cellAt(address: string, sheet: FormulaSheet): FormulaPlace | { issues: FormulaIssue[] }
	/**
	 * The text of the cells from one to another as a person types it: `B2`,
	 * `B2:C5`, or `B:C` for whole columns. `undefined` when a corner has no
	 * address.
	 */
	rangeAddress(
		from: FormulaPlace,
		to: FormulaPlace,
		columns: boolean,
		sheet: FormulaSheet,
	): string | undefined
	/** The references of a formula text at a cell, as a person types it, with the cells that each one names. */
	references(text: string, at: FormulaPlace, sheet: FormulaSheet): FormulaReference[]
	/** Which of the references holds a cell, and at which edges, by the places of the cells in the document. */
	marks(
		references: readonly FormulaReference[],
		sheet: FormulaSheet,
	): (rowId: string, columnId: string) => FormulaReferenceMark | undefined
}
