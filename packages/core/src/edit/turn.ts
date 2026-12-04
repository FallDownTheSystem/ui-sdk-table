import type { CellEdit } from './cells'

export type TurnValues = {
	/** Keeps the values of a report that no listener refused, until the turn ends or other rows come. */
	add(edits: readonly CellEdit[]): void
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
	type Held = {
		rows: unknown
		reports: (readonly CellEdit[])[]
		/** By row id, then by column id. Built at the first read: most turns have one report and no read. */
		cells?: Map<string, Map<string, unknown>>
		read: number
	}
	let held: Held | undefined

	return {
		add(edits) {
			if (!edits.length) return
			const now = rows()
			if (held && held.rows !== now) held = undefined
			if (held) {
				held.reports.push(edits)
				return
			}
			const mine: Held = { rows: now, reports: [edits], read: 0 }
			held = mine
			queueMicrotask(() => {
				if (held === mine) held = undefined
			})
		},
		read(rowId, columnId) {
			if (!held) return undefined
			if (held.rows !== rows()) {
				held = undefined
				return undefined
			}
			const cells = (held.cells ??= new Map())
			for (; held.read < held.reports.length; held.read++) {
				for (const edit of held.reports[held.read] ?? []) {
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
	/** Runs an action of the table: in it, `get` gives the state of now. */
	act<Result>(run: () => Result): Result
	/** Runs a reaction to the store or to new options: in it, `get` gives the store, also inside an action. */
	react<Result>(run: () => Result): Result
	/**
	 * Holds a value that the table reported and that no listener refused.
	 * `given` is what the owner passed for the key before the report.
	 */
	took(key: keyof State, value: unknown, given: unknown): void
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
 * Only an action sees the held values. A part shows the store, and a
 * reaction to the store reads the store: a value that the owner never takes
 * must not reach the screen or a state that the table derives from it. The
 * hold of a key ends when the owner passes a value for it, whatever value,
 * and at the end of the turn. A key that the table keeps itself is never
 * held: the store has its value at once.
 */
export function createHeldState<State extends object>(keyed: {
	store: () => State
	/** The options of the owner: a key that it passes, or `undefined` when the table keeps the key. */
	options: () => object
	/** The keys that the table derives from the state, from the state of now. It may read `get`. */
	derive?: (now: State) => Partial<State>
}): HeldState<State> {
	const held = new Map<keyof State, { given: unknown; value: unknown }>()
	let acting = 0
	let reacting = 0
	let version = 0
	let merged: { base: State; version: number; state: State } | undefined
	let deriving: State | undefined
	// A read in an action can come for every cell of a write: the held keys are checked again only for new options.
	let checked: object | undefined

	function get(): State {
		const base = keyed.store()
		if (!acting || reacting || !held.size) return base
		if (deriving) return deriving
		const options = keyed.options()
		if (options !== checked) {
			checked = options
			for (const [key, entry] of held) {
				if (Reflect.get(options, key) === entry.given) continue
				held.delete(key)
				version++
			}
		}
		if (!held.size) return base
		if (merged?.base === base && merged.version === version) return merged.state
		const now: State = { ...base }
		for (const [key, entry] of held) Reflect.set(now, key, entry.value)
		deriving = now
		try {
			Object.assign(now, keyed.derive?.(now))
		} finally {
			deriving = undefined
		}
		merged = { base, version, state: now }
		return now
	}

	return {
		get,
		act(run) {
			acting++
			try {
				return run()
			} finally {
				acting--
			}
		},
		react(run) {
			reacting++
			try {
				return run()
			} finally {
				reacting--
			}
		},
		took(key, value, given) {
			const passed: unknown = Reflect.get(keyed.options(), key)
			// The table keeps the key, or the owner answered inside its listener.
			if (passed === undefined || passed !== given) return
			const entry = { given: passed, value }
			held.set(key, entry)
			version++
			queueMicrotask(() => {
				if (held.get(key) !== entry) return
				held.delete(key)
				version++
			})
		},
	}
}
