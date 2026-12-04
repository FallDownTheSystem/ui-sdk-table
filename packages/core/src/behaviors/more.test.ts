import { afterEach, describe, expect, test } from 'vite-plus/test'
import { createLoadMore, type LoadedEnd } from './more'

afterEach(() => document.body.replaceChildren())

function setup(enabled = true) {
	const destroy: (() => void)[] = []
	const asked: LoadedEnd[] = []
	const now = {
		enabled,
		ready: true,
		near: true,
		end: { count: 20, first: 'r0', last: 'r19' } as LoadedEnd,
		rows: {} as object,
		height: 600,
	}
	const more = createLoadMore(
		{ onDestroy: (fn: () => void) => destroy.push(fn) },
		{
			enabled: () => now.enabled,
			ready: () => now.ready,
			end: () => now.end,
			rows: () => now.rows,
			near: () => now.near,
			ask: (end) => asked.push(end),
		},
	)
	const body = document.createElement('tbody')
	body.getBoundingClientRect = () => ({ height: now.height }) as DOMRect
	document.body.append(body)
	const unbind = more.bindBody(body)
	const scroll = () => window.dispatchEvent(new Event('scroll'))
	return {
		now,
		asked,
		more,
		scroll,
		done: () => {
			unbind()
			for (const fn of destroy) fn()
		},
	}
}

describe('the ask for more rows', () => {
	test('asks once for an end, however often the person scrolls there', () => {
		const { now, asked, scroll, done } = setup()
		try {
			scroll()
			scroll()
			expect(asked).toEqual([{ count: 20, first: 'r0', last: 'r19' }])
			now.near = false
			scroll()
			now.near = true
			scroll()
			expect(asked).toHaveLength(1)
		} finally {
			done()
		}
	})

	test('asks nothing while it is not ready, and asks when it gets ready', () => {
		const { now, asked, scroll, done } = setup()
		try {
			now.ready = false
			scroll()
			expect(asked).toEqual([])
			now.ready = true
			scroll()
			expect(asked).toHaveLength(1)
		} finally {
			done()
		}
	})

	test('asks nothing when the end is not near', () => {
		const { now, asked, scroll, done } = setup()
		try {
			now.near = false
			scroll()
			expect(asked).toEqual([])
		} finally {
			done()
		}
	})

	test('a load that brought no rows is not asked again', () => {
		const { now, asked, scroll, done } = setup()
		try {
			scroll()
			now.ready = false
			scroll()
			now.ready = true
			scroll()
			expect(asked).toHaveLength(1)
		} finally {
			done()
		}
	})

	test('more rows ask again once the page shows them: the body grew', () => {
		const { now, asked, scroll, done } = setup()
		try {
			scroll()
			now.end = { count: 40, first: 'r0', last: 'r39' }
			// The renderer did not add the rows yet: the frame is still at the old end.
			scroll()
			expect(asked).toHaveLength(1)
			now.height = 1200
			scroll()
			expect(asked.map((end) => end.last)).toEqual(['r19', 'r39'])
		} finally {
			done()
		}
	})

	test('rows that add no height ask once the renderer is done, not on a scroll before', async () => {
		const { now, asked, more, scroll, done } = setup()
		try {
			scroll()
			// The new rows are in a closed group: the body keeps its height.
			now.end = { count: 40, first: 'r0', last: 'r39' }
			scroll()
			expect(asked).toHaveLength(1)
			more.refresh()
			await new Promise((resolve) => setTimeout(resolve, 100))
			expect(asked.map((end) => end.last)).toEqual(['r19', 'r39'])
		} finally {
			done()
		}
	})

	test('a table that loads no more rows follows no scroll', () => {
		const { now, asked, scroll, done } = setup(false)
		try {
			scroll()
			expect(asked).toEqual([])
			now.enabled = true
			scroll()
			// Nothing listens until a change of the options turns the mode on.
			expect(asked).toEqual([])
		} finally {
			done()
		}
	})

	test('rows that replace the rows are a new end at once', () => {
		const { now, asked, scroll, done } = setup()
		try {
			scroll()
			now.end = { count: 20, first: 'q0', last: 'q19' }
			scroll()
			expect(asked.map((end) => end.first)).toEqual(['r0', 'q0'])
		} finally {
			done()
		}
	})

	test('a server that has more again is asked again for the same rows', () => {
		const { asked, more, scroll, done } = setup()
		try {
			scroll()
			more.forget()
			scroll()
			expect(asked).toHaveLength(2)
		} finally {
			done()
		}
	})

	test('after a restart, only rows that come ask, also with the end of the old rows', () => {
		const { now, asked, more, scroll, done } = setup()
		try {
			scroll()
			more.restart(true)
			// The rows of the old list are still there, and more of them than at the ask.
			now.end = { count: 40, first: 'r0', last: 'r39' }
			now.height = 1200
			scroll()
			expect(asked).toHaveLength(1)
			// The rows of the new list: the same count and the same last row as the old.
			now.rows = {}
			scroll()
			expect(asked).toHaveLength(2)
		} finally {
			done()
		}
	})

	test('an end far above the screen is near nothing: the page went on past the table', () => {
		const asked: LoadedEnd[] = []
		let bottom = -3 * window.innerHeight
		const more = createLoadMore(
			{ onDestroy: () => {} },
			{
				enabled: () => true,
				ready: () => true,
				end: () => ({ count: 20, first: 'r0', last: 'r19' }),
				rows: () => [],
				ask: (end) => asked.push(end),
			},
		)
		const body = document.createElement('tbody')
		body.getClientRects = () => [new DOMRect()] as unknown as DOMRectList
		body.getBoundingClientRect = () => new DOMRect(0, bottom - 600, 400, 600)
		document.body.append(body)
		const unbind = more.bindBody(body)
		window.dispatchEvent(new Event('scroll'))
		expect(asked).toEqual([])
		// Less than one screen above the top: a fast scroll past the end still asks.
		bottom = -window.innerHeight / 2
		window.dispatchEvent(new Event('scroll'))
		expect(asked).toHaveLength(1)
		unbind()
	})

	test('a body without a box is near nothing: a hidden table loads no rows', () => {
		const asked: LoadedEnd[] = []
		const more = createLoadMore(
			{ onDestroy: () => {} },
			{
				enabled: () => true,
				ready: () => true,
				end: () => ({ count: 0, first: undefined, last: undefined }),
				rows: () => [],
				ask: (end) => asked.push(end),
			},
		)
		const body = document.createElement('tbody')
		document.body.append(body)
		const unbind = more.bindBody(body)
		window.dispatchEvent(new Event('scroll'))
		expect(asked).toEqual([])
		unbind()
	})
})
