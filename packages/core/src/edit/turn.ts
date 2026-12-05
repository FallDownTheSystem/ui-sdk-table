import type { CellEdit } from './cells'

export type TurnValues = {
	/**
	 * Keeps the values of a report from the moment its listener is told them,
	 * until the turn ends or other rows come: an action that the listener runs
	 * starts from them. `refused` says whether the listener refused them, and
	 * counts until `keep`; `drop` is for a refusal.
	 */
	add(edits: readonly CellEdit[], refused?: () => boolean): { keep: () => void; drop: () => void }
	/** The value of a cell that was reported in this turn, or `undefined` when the rows say it. */
	read(rowId: string, columnId: string): { value: unknown } | undefined
}

/**
 * The values that the table reported in this turn.
 *
 * The table never writes a row. It reports an edit, and the owner passes new
 * rows at its next render. Until then the table has the rows of the last
 * render, and a second report in the same turn (two calls from code, an undo
 * after an undo) would hold the value before the first report as the value
 * of now. So for one turn the table reads a cell that it reported from here.
 *
 * The values are held for one turn only. An owner that did not take an edit
 * shows that in its rows, and the rows are the truth: after the turn, and as
 * soon as other rows come, the table reads them again.
 */
export function createTurnValues(rows: () => unknown): TurnValues {
	type Report = { edits: readonly CellEdit[]; refused: (() => boolean) | undefined }
	type Held = {
		rows: unknown
		reports: Report[]
		/** By row id, then by column id. Built at the first read: most turns have one report and no read. */
		cells?: Map<string, Map<string, unknown>>
		read: number
	}
	let held: Held | undefined
	const none = { keep: () => {}, drop: () => {} }

	/** Takes a report out, and the cells read from it with it. */
	function remove(report: Report): void {
		if (!held) return
		const index = held.reports.indexOf(report)
		if (index < 0) return
		held.reports.splice(index, 1)
		held.cells = undefined
		held.read = 0
	}

	return {
		add(edits, refused) {
			if (!edits.length) return none
			const now = rows()
			if (held && held.rows !== now) held = undefined
			const report: Report = { edits, refused }
			if (held) held.reports.push(report)
			else {
				const mine: Held = { rows: now, reports: [report], read: 0 }
				held = mine
				queueMicrotask(() => {
					if (held === mine) held = undefined
				})
			}
			return {
				keep: () => (report.refused = undefined),
				drop: () => remove(report),
			}
		},
		read(rowId, columnId) {
			if (!held) return undefined
			if (held.rows !== rows()) {
				held = undefined
				return undefined
			}
			// A listener can refuse its values and then run an action, before it returns.
			if (held.reports.some((report) => report.refused?.())) {
				held.reports = held.reports.filter((report) => !report.refused?.())
				held.cells = undefined
				held.read = 0
			}
			const cells = (held.cells ??= new Map())
			for (; held.read < held.reports.length; held.read++) {
				for (const edit of held.reports[held.read]?.edits ?? []) {
					let row = cells.get(edit.rowId)
					if (!row) cells.set(edit.rowId, (row = new Map()))
					row.set(edit.columnId, edit.value)
				}
			}
			const row = cells.get(rowId)
			return row?.has(columnId) ? { value: row.get(columnId) } : undefined
		},
	}
}

export type HeldState<State extends object> = {
	/** The state of now inside an action, else the state of the store. */
	get(): State
	/** Runs the code that computes a change: in it, `get` gives the state of now, also inside a reaction. */
	act<Result>(run: () => Result): Result
	/**
	 * Runs what the table tells: a store write and the renders and reactions
	 * that it starts, a listener of the owner. In it, `get` gives the store,
	 * also inside an action. The run that started last decides.
	 */
	react<Result>(run: () => Result): Result
	/**
	 * Runs a read for the caller of an action (`getCellFormat`): the state of
	 * now after its own action, and the store inside a reaction, where the
	 * screen is drawn.
	 */
	read<Result>(run: () => Result): Result
	/**
	 * Runs a read of the screen: in it, `get` gives the store, also inside an
	 * action. A place in the grid and the rows and columns at it are of the
	 * screen.
	 */
	screen<Result>(run: () => Result): Result
	/**
	 * Holds a value that the table tells the owner, from that moment: an action
	 * that the listener of the owner runs starts from it. `given` is what the
	 * owner passed for the key before; `refused` says whether the listener
	 * refused it meanwhile. `release` is for a refusal, and leaves a hold that
	 * came later for the key alone. `settle` is for the end of the report: the
	 * refusal is over, and the hold ends with the turn, after what the listener
	 * queued.
	 */
	hold(
		key: keyof State,
		value: unknown,
		given: unknown,
		refused?: () => boolean,
	): { release: () => void; settle: () => void }
	/**
	 * Options that the owner passed: a key that they pass with another value
	 * than the held one was given, or no more, ends its hold. Every pass
	 * counts, also of the same object changed.
	 */
	passed(options: object): void
}

/**
 * The state of now: the state of the store, with the values that the table
 * reported in this turn and that the owner did not pass back yet.
 *
 * The store follows the owner, and an owner that holds a key passes the new
 * value at its next render. A second action in the same turn (two calls from
 * code, an undo after an undo) would start from the value before the first
 * one, and the first change would be lost without a word: `createChange`
 * compares with the store, and so does every reader of the store. So an
 * action reads the state of now, and so does the `createChange` of the table.
 *
 * Only the code that computes a change sees the held values. A part, a
 * reaction to the store and a listener of the owner read the store: a value
 * that the owner never takes must not reach the screen or a state that the
 * table derives from it. A part of a renderer renders inside the store write
 * itself, so the write runs in `react`. The hold of a key ends when the owner
 * passes another value for it, or none, and at the end of the turn. A key
 * that the table keeps itself is never held: the store has its value at once.
 *
 * A place in the grid (the active cell, a range, the index of a row) is of
 * the screen: the person chose it in the rows that the store shows, and
 * during the turn the table cannot tell a value that the owner will pass
 * from one that it ignores. So an action finds a place, and the row or the
 * column at it, in the store (`screen`), and computes its change from the
 * state of now. An action that names a row that the screen does not show
 * yet finds every place from now: an owner that took the change shows the
 * row there next.
 */
export function createHeldState<State extends object>(keyed: {
	store: () => State
	/** The options of the owner: a key that it passes, or `undefined` when the table keeps the key. */
	options: () => object
	/** The keys that the table derives from the state, from the state of now. It may read `get`. */
	derive?: (now: State) => Partial<State>
}): HeldState<State> {
	type Entry = {
		given: unknown
		value: unknown
		before: Entry | undefined
		refused: (() => boolean) | undefined
		ended?: true
	}
	const held = new Map<keyof State, Entry>()
	// The run that started last decides: an action inside a reaction inside an action reads now.
	let mode: 'top' | 'act' | 'react' = 'top'
	let version = 0
	let merged: { base: State; version: number; state: State } | undefined
	let deriving: State | undefined

	function get(): State {
		const base = keyed.store()
		if (mode !== 'act' || !held.size) return base
		if (deriving) return deriving
		// A listener can refuse its value and then run an action, before it returns.
		for (const [key, entry] of held) {
			let current: Entry | undefined = entry
			while (current?.refused?.()) {
				release(key, current, true)
				current = held.get(key)
			}
		}
		if (!held.size) return base
		if (merged?.base === base && merged.version === version) return merged.state
		const state: State = { ...base }
		for (const [key, entry] of held) Reflect.set(state, key, entry.value)
		deriving = state
		try {
			Object.assign(state, keyed.derive?.(state))
		} finally {
			deriving = undefined
		}
		merged = { base, version, state }
		return state
	}

	function within<Result>(next: 'act' | 'react', run: () => Result): Result {
		const outer = mode
		mode = next
		try {
			return run()
		} finally {
			mode = outer
		}
	}

	/** Ends a hold. A hold that came later stays; one that came before comes back, for a refusal. */
	function release(key: keyof State, entry: Entry, back: boolean): void {
		if (held.get(key) !== entry) return
		const before = back ? entry.before : undefined
		if (before && !before.ended) held.set(key, before)
		else held.delete(key)
		version++
	}

	return {
		get,
		act: (run) => within('act', run),
		react: (run) => within('react', run),
		read: (run) => (mode === 'react' ? run() : within('act', run)),
		screen: (run) => (mode === 'act' ? within('react', run) : run()),
		hold(key, value, given, refused) {
			// The table keeps the key, or the owner passed another value already.
			if (given === undefined || Reflect.get(keyed.options(), key) !== given) {
				return { release: () => {}, settle: () => {} }
			}
			const entry: Entry = { given, value, before: held.get(key), refused }
			held.set(key, entry)
			version++
			let settled = false
			return {
				release: () => release(key, entry, true),
				settle: () => {
					if (settled) return
					settled = true
					entry.refused = undefined
					queueMicrotask(() => {
						entry.ended = true
						release(key, entry, false)
					})
				},
			}
		},
		passed(options) {
			// A Map keeps the walk right when it deletes the key that the walk is on.
			for (const [key, entry] of held) {
				if (Reflect.get(options, key) === entry.given) continue
				held.delete(key)
				version++
			}
		},
	}
}
