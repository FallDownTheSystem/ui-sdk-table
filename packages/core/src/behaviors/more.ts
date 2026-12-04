import type { PrimitiveContext } from '@ui-sdk/core'
import { scrollParents } from '../window/frame'

/** The rows that the table has, as far as an ask for more rows needs them. */
export type LoadedEnd = { count: number; first: string | undefined; last: string | undefined }

export type LoadMore = {
	/** Follows the frame of the body and asks when its end comes near. */
	bindBody: (el: HTMLElement) => () => void
	/** Checks once the renderer has put the rows of now in the page. */
	refresh: () => void
	/** Forgets the end it asked at, so the same rows can ask again. */
	forget: () => void
	/** Asks now, wherever the end is, and remembers the end, so a scroll in the same moment asks nothing more. */
	ask: () => void
	/**
	 * Starts the list again: forgets the end it asked at, and scrolls up to
	 * the top of the table. With `held`, the owner replaces the rows for the
	 * new list: the table asks for nothing until other rows come, since the
	 * end of the old rows is no end of the new list.
	 */
	restart: (held: boolean) => void
}

/**
 * Asks the owner for more rows when the end of the loaded rows comes within
 * one frame of the frame. It asks once for each end: not again until other
 * rows come or `forget` runs, so an owner whose load failed or brought no
 * rows is not asked in a loop.
 *
 * The check reads the page. A check right after new rows would see the page
 * before the renderer added them, with the frame still at the end, and ask a
 * second time. So it runs on a scroll, on a new size of the body and two
 * frames after a change. On a scroll or a new size, an end whose body did not
 * grow is no new end yet; two frames after a change the renderer is done, so
 * rows that add no height (a closed group) are a new end there.
 *
 * A table that does not load more rows watches nothing: no listener, no observer.
 */
export function createLoadMore(
	context: Pick<PrimitiveContext<any, any, any>, 'onDestroy'>,
	options: {
		/** Whether the table loads more rows at all. */
		enabled: () => boolean
		/** Whether the table may ask now: the owner has more rows and loads none. */
		ready: () => boolean
		end: () => LoadedEnd
		/** The rows that the owner gave. Rows that replace them are a new array. */
		rows: () => object
		/** Whether the place of the body in the page can tell the table anything. */
		near?: (body: HTMLElement) => boolean
		ask: (end: LoadedEnd) => void
	},
): LoadMore {
	let body: HTMLElement | undefined
	let candidates: HTMLElement[] = []
	let asked: { end: LoadedEnd; height: number } | undefined
	/**
	 * The rows at the last check, which runs two frames after each change.
	 * A restart can come together with the rows of the new list, so the rows
	 * of the old list are the ones that the table saw before.
	 */
	let seen: object | undefined
	/** The rows of a list that a restart ended, while they are still the rows of the table. */
	let stale: object | undefined
	/** The body that the listeners follow, and how to stop. */
	let watching: { el: HTMLElement; stop: () => void } | undefined
	let later = 0
	let destroyed = false

	/** The element that scrolls the rows, or `undefined` for the page. */
	const frame = () => candidates.find((el) => el.scrollHeight > el.clientHeight)

	/**
	 * Whether the end of the rows is within one frame of the end of the frame,
	 * and not more than one frame above its top. An end far above is a page
	 * that the person scrolled on past the table: rows added there move
	 * nothing into view, and with scroll anchoring the end stays above after
	 * each load.
	 */
	function nearEnd(el: HTMLElement): boolean {
		// A table in a closed tab or a hidden panel has no box: it is near nothing.
		if (!el.isConnected || el.getClientRects().length === 0) return false
		const view = el.ownerDocument.defaultView
		if (!view) return false
		const scroller = frame()
		const top = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0
		const height = scroller ? scroller.clientHeight : view.innerHeight
		const bottom = el.getBoundingClientRect().bottom
		return bottom >= top - height && bottom <= top + height * 2
	}

	function check(settled = false): void {
		if (destroyed || !body) return
		seen = options.rows()
		if (!options.ready()) return
		if (!(options.near ?? nearEnd)(body)) return
		// Compared by the array and not by its end: the rows of the new list can
		// have the count and the last row of the old.
		if (stale) {
			if (seen === stale) return
			stale = undefined
		}
		const end = options.end()
		const height = body.getBoundingClientRect().height
		if (asked) {
			const before = asked.end
			if (before.count === end.count && before.last === end.last) return
			// The same first row and the same height: the page does not show the new rows yet.
			if (
				!settled &&
				before.first === end.first &&
				asked.height === height &&
				end.count > before.count
			)
				return
		}
		asked = { end, height }
		options.ask(end)
	}

	/** Starts to follow the body once the table loads more rows. */
	function watch(): void {
		const el = body
		if (!el || watching?.el === el || destroyed || !options.enabled()) return
		watching?.stop()
		let leave: (() => void) | undefined
		let stopped = false
		const scrolled = () => check()
		// A renderer can bind the body before it is in the page, and the frame is
		// found from its parents: wait until it is in the page.
		const join = () => {
			if (stopped || leave || !el.isConnected) return
			const view = el.ownerDocument.defaultView
			const parents = scrollParents(el, 'block')
			candidates = parents
			const sources: (HTMLElement | Window)[] = view ? [...parents, view] : parents
			for (const source of sources) {
				source.addEventListener('scroll', scrolled, { passive: true })
			}
			view?.addEventListener('resize', scrolled, { passive: true })
			// A frame that grows, by a splitter or a panel, can bring the end near
			// without a scroll, and a frame that does not scroll gets no scroll.
			for (const parent of parents) sized?.observe(parent)
			leave = () => {
				for (const source of sources) source.removeEventListener('scroll', scrolled)
				view?.removeEventListener('resize', scrolled)
			}
			refresh()
		}
		// The body grows when the renderer adds rows: that is the moment to look again.
		// The observer follows the frames too, once the body is in the page.
		const sized =
			typeof ResizeObserver === 'undefined'
				? undefined
				: new ResizeObserver(() => {
						join()
						check()
					})
		sized?.observe(el)
		watching = {
			el,
			stop: () => {
				stopped = true
				sized?.disconnect()
				leave?.()
			},
		}
		join()
		queueMicrotask(join)
	}

	function refresh(): void {
		if (!options.enabled()) return
		watch()
		const view = body?.ownerDocument.defaultView
		if (!view) return
		view.cancelAnimationFrame(later)
		later = view.requestAnimationFrame(() => {
			later = view.requestAnimationFrame(() => {
				later = 0
				check(true)
			})
		})
	}

	context.onDestroy(() => {
		destroyed = true
		watching?.stop()
		if (later) body?.ownerDocument.defaultView?.cancelAnimationFrame(later)
	})

	return {
		bindBody(el) {
			body = el
			watch()
			return () => {
				if (watching?.el === el) {
					watching.stop()
					watching = undefined
				}
				if (body === el) {
					body = undefined
					candidates = []
				}
			}
		},
		refresh,
		ask() {
			const end = options.end()
			asked = { end, height: body?.getBoundingClientRect().height ?? 0 }
			options.ask(end)
		},
		forget() {
			asked = undefined
			stale = undefined
		},
		restart(held) {
			asked = undefined
			stale = held ? seen : undefined
			const el = body
			const table = el?.parentElement
			const view = el?.ownerDocument.defaultView
			if (!el?.isConnected || !table || !view) return
			const scroller = frame()
			// A page with a bar of its own says how much of the top it covers.
			const covered = scroller
				? 0
				: Number.parseFloat(view.getComputedStyle(table).getPropertyValue('--table-sticky-top')) ||
					0
			const top = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : covered
			const by = table.getBoundingClientRect().top - top
			// Up only: a table that starts below the top of its frame is at its start already.
			if (by >= 0) return
			if (!scroller) view.scrollBy({ top: by, behavior: 'instant' })
			else if (typeof scroller.scrollTo === 'function') {
				scroller.scrollTo({ top: scroller.scrollTop + by, behavior: 'instant' })
			} else scroller.scrollTop += by
		},
	}
}
