import { expect, test } from 'vite-plus/test'
import { createHeldState } from './turn'

type State = { open: readonly string[]; count: number; first?: string }

function setup(owner: Partial<Record<keyof State, unknown>>, store: State) {
	let options: object = { ...owner }
	const held = createHeldState<State>({
		store: () => store,
		options: () => options,
		derive: (now) => ({ first: now.open[0] }),
	})
	// The owner passes new options as a new object, as UI SDK holds them.
	const pass = (next: Partial<Record<keyof State, unknown>>) => {
		options = { ...options, ...next }
		held.passed(options)
	}
	return { held, pass }
}

test('an action reads a value that the owner holds as the table reported it, for one turn', async () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({ open: store.open }, store)
	held.hold('open', ['a'], store.open).settle()
	// The owner did not pass the value back yet, and the store still holds the old one.
	expect(held.act(() => held.get().open)).toEqual(['a'])
	held.hold('open', ['a', 'b'], store.open).settle()
	expect(held.act(() => held.get().open)).toEqual(['a', 'b'])

	// The turn is over and the owner passed nothing: the store is the truth again.
	await Promise.resolve()
	expect(held.act(() => held.get())).toBe(store)
})

test('a hold lasts past what the listener queued in its report, and a refusal after the report counts no more', async () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({ open: store.open }, store)
	let canceled = false
	const handle = held.hold('open', ['a'], store.open, () => canceled)
	// The listener queues an action for later in the turn.
	let seen: readonly string[] | undefined
	queueMicrotask(() => (seen = held.act(() => held.get().open)))
	handle.settle()
	canceled = true
	await Promise.resolve()
	expect(seen).toEqual(['a'])
})

test('outside an action, and in a reaction inside one, the state is the store', () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({ open: store.open }, store)
	held.hold('open', ['a'], store.open)
	expect(held.get()).toBe(store)
	expect(held.act(() => held.react(() => held.get()))).toBe(store)
})

test('an action that a reaction runs reads the state of now: the run that started last decides', () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({ open: store.open }, store)
	held.hold('open', ['a'], store.open)
	expect(held.react(() => held.act(() => held.get().open))).toEqual(['a'])
	expect(held.act(() => held.react(() => held.act(() => held.get().open)))).toEqual(['a'])
})

test('a refusal releases its own hold, and leaves a hold that came after it for the key', () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({ open: store.open }, store)
	const outer = held.hold('open', ['a', 'b', 'c'], store.open)
	// The listener of the owner ran an action of its own.
	held.hold('open', ['a', 'b'], store.open)
	outer.release()
	expect(held.act(() => held.get().open)).toEqual(['a', 'b'])
	// A refused value gives the key back to the value before it.
	held.hold('open', ['x'], store.open).release()
	expect(held.act(() => held.get().open)).toEqual(['a', 'b'])
})

test('the keys that the table derives follow the state of now', () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({ open: store.open }, store)
	held.hold('open', ['a'], store.open)
	const now = held.act(() => held.get())
	expect(now.first).toBe('a')
	// One object for the same held values, so a memo that reads it keeps its answer.
	expect(held.act(() => held.get())).toBe(now)
})

test('a value from the owner ends the hold at once, whatever it is', () => {
	const store: State = { open: [], count: 0 }
	const { held, pass } = setup({ open: store.open }, store)
	held.hold('open', ['a'], store.open)
	expect(held.act(() => held.get().open)).toEqual(['a'])
	// The owner answered with a value of its own.
	pass({ open: ['other'] })
	store.open = ['other']
	expect(held.act(() => held.get().open)).toEqual(['other'])
})

test('an owner that answered inside its listener is not held over', () => {
	const store: State = { open: [], count: 0 }
	const before = store.open
	const { held, pass } = setup({ open: before }, store)
	pass({ open: ['a', 'z'] })
	store.open = ['a', 'z']
	held.hold('open', ['a'], before)
	expect(held.act(() => held.get().open)).toEqual(['a', 'z'])
})

test('a value that the table keeps itself is never held: the store is right at once', () => {
	const store: State = { open: [], count: 0 }
	const { held } = setup({}, store)
	held.hold('count', 1, undefined)
	expect(held.act(() => held.get())).toBe(store)
})
