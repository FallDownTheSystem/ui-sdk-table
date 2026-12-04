import { isRTL, type PrimitiveContext } from '@ui-sdk/core'
import {
	fixedMetrics,
	measuredMetrics,
	rangeFor,
	windowSegments,
	type RowMetrics,
	type RowRange,
} from '../window/metrics'

export type RowAlign = 'start' | 'center' | 'end' | 'nearest'

/** The part of a list that is rendered. Keep it in the state of the primitive. */
export type ListWindowState = RowRange & {
	/** Items outside the range that stay rendered, such as the row that has focus. */
	keep: readonly number[]
	/**
	 * The sizes of the gaps, for a window whose items have sizes that change
	 * without a change of the range: a new size of an item in a gap changes the
	 * size of its spacer, and so the state.
	 */
	gaps?: readonly number[]
}

/** The part of the rows that is rendered. Keep it in the state of the primitive. */
export type RowWindowState = ListWindowState

export type RowWindowPart =
	| { kind: 'rows'; from: number; to: number }
	/** A spacer for the rows that are not rendered. `size` is their height in pixels. */
	| { kind: 'gap'; key: string; from: number; to: number; size: number }

/**
 * The two directions a list can run in. `block` is the rows of a table, from
 * the top down; `inline` is its columns, from the start edge to the end edge.
 */
export type WindowAxis = 'block' | 'inline'

type ListWindow = {
	bindOrigin: (el: HTMLElement) => () => void
	bindBody: (el: HTMLElement) => () => void
	bindItem: (el: HTMLElement, id: string) => () => void
	parts: () => RowWindowPart[] | undefined
	scrollTo: (id: string, align?: RowAlign) => boolean
	refresh: () => void
	rendered: (id: string) => boolean
}

export type RowWindow = {
	/**
	 * Joins the first spacer of the body: the place where the list of rows
	 * starts. Return the result from its `bind`.
	 */
	bindOrigin(el: HTMLElement): () => void
	/** Joins the element that holds the rows, to know which row has focus. Return the result from `bind`. */
	bindBody(el: HTMLElement): () => void
	/** Joins a row, so its height is measured. Return the result from the `bind` of the row slot. */
	bindRow(el: HTMLElement, id: string): () => void
	/** What the body renders, in order, or `undefined` when every row is rendered. */
	parts(): RowWindowPart[] | undefined
	/** Scrolls a row into the frame, in one step. Returns `false` for a row that is not in the list. */
	scrollTo(id: string, align?: RowAlign): boolean
	/** Reads the options again. Call it when an option of the window changed. */
	refresh(): void
	/** Whether a row has an element in the page now. */
	rendered(id: string): boolean
}

export type ColumnWindow = {
	/**
	 * Joins the spacer cell where the columns that scroll start. Return the
	 * result from its `bind`.
	 */
	bindOrigin(el: HTMLElement): () => void
	/** Joins the header cell of a column, so the window knows that the column is in the page. */
	bindColumn(el: HTMLElement, id: string): () => void
	/** What each row renders of the columns that scroll, in order, or `undefined` when every column is rendered. */
	parts(): RowWindowPart[] | undefined
	/** Scrolls a column into the frame, in one step. Returns `false` for a column that does not scroll. */
	scrollTo(id: string, align?: RowAlign): boolean
	/** Reads the options again. Call it when an option of the window changed. */
	refresh(): void
	/** Whether the header cell of a column is in the page now. */
	rendered(id: string): boolean
}

// Scroll anchoring is switched off on the frame while a window uses it.
// Two windows can share one frame, so the frame keeps count: the first one
// stores the value it found, and the last one to leave puts it back.
const anchors = new WeakMap<HTMLElement, { count: number; before: string }>()

function holdAnchor(el: HTMLElement): () => void {
	const held = anchors.get(el) ?? {
		count: 0,
		before: el.style.getPropertyValue('overflow-anchor'),
	}
	held.count++
	anchors.set(el, held)
	el.style.setProperty('overflow-anchor', 'none')
	return () => {
		held.count--
		if (held.count > 0) return
		anchors.delete(el)
		if (held.before) el.style.setProperty('overflow-anchor', held.before)
		else el.style.removeProperty('overflow-anchor')
	}
}

/** The window before the page tells where the frame is: the first items, as many as fill a frame of a usual size. */
export function firstRowWindow(size: number, overscan: number): ListWindowState {
	const end = Math.ceil(FIRST_FRAME / Math.max(1, size)) + Math.max(0, overscan)
	return { start: 0, end, keep: [] }
}

// The size of the frame before the page tells its real size, and on the server.
const FIRST_FRAME = 800

/**
 * What differs between the two directions. Every place along the axis is a
 * number that grows toward the end of the list: on a page that runs from right
 * to left, the columns start at the right, so the numbers there are the
 * negated distances from the left edge of the screen.
 */
type Axis = {
	overflow(style: CSSStyleDeclaration): string
	/** Whether the content of an element is longer than the element, along the axis. */
	scrolls: (el: HTMLElement) => boolean
	/** Where a box starts and ends along the axis. */
	edges(rect: DOMRect, rtl: boolean): [number, number]
	/** Where the inside of a scroll frame starts and ends, without its borders and scrollbars. */
	inside(el: HTMLElement, rtl: boolean): [number, number]
	/** Where the screen starts and ends, when the page is the frame. */
	screen(view: Window, rtl: boolean): [number, number]
	size(rect: DOMRect): number
	/** Scrolls an element or the page so that the frame moves this far toward the end of the list. */
	scrollBy(scroller: HTMLElement | undefined, view: Window, pixels: number, rtl: boolean): void
	/** Where a browser scrolls an element into view, without a window. */
	intoView(align: RowAlign): ScrollIntoViewOptions
}

// The move is in one step, also on a page with `scroll-behavior: smooth`.
// An animated scroll would leave the frame at its old place for the read
// that comes next, and a jump to a far item would never arrive.
const block: Axis = {
	overflow: (style) => style.overflowY,
	scrolls: (el) => el.scrollHeight > el.clientHeight,
	edges: (rect) => [rect.top, rect.bottom],
	inside(el) {
		const top = el.getBoundingClientRect().top + el.clientTop
		return [top, top + el.clientHeight]
	},
	screen: (view) => [0, view.innerHeight],
	size: (rect) => rect.height,
	scrollBy(scroller, view, pixels) {
		if (!scroller) view.scrollBy({ top: pixels, behavior: 'instant' })
		else if (typeof scroller.scrollTo === 'function') {
			scroller.scrollTo({ top: scroller.scrollTop + pixels, behavior: 'instant' })
		} else scroller.scrollTop += pixels
	},
	intoView: (align) => ({ block: align }),
}

// From right to left, the scroll position of a frame is 0 at the start and
// goes below 0 toward the end, so a move toward the end is a smaller number.
const inline: Axis = {
	overflow: (style) => style.overflowX,
	scrolls: (el) => el.scrollWidth > el.clientWidth,
	edges: (rect, rtl) => (rtl ? [-rect.right, -rect.left] : [rect.left, rect.right]),
	inside(el, rtl) {
		const left = el.getBoundingClientRect().left + el.clientLeft
		const right = left + el.clientWidth
		return rtl ? [-right, -left] : [left, right]
	},
	screen: (view, rtl) => (rtl ? [-view.innerWidth, 0] : [0, view.innerWidth]),
	size: (rect) => rect.width,
	scrollBy(scroller, view, pixels, rtl) {
		const left = rtl ? -pixels : pixels
		if (!scroller) view.scrollBy({ left, behavior: 'instant' })
		else if (typeof scroller.scrollTo === 'function') {
			scroller.scrollTo({ left: scroller.scrollLeft + left, behavior: 'instant' })
		} else scroller.scrollLeft += left
	},
	intoView: (align) => ({ inline: align }),
}

/**
 * A window over a list of a real table: of many items, only those near the
 * scroll frame are rendered, and a spacer stands in for each run of items
 * that is not. The items are the rows (`block`) or the columns (`inline`).
 *
 * The scroll position belongs to the browser and to the person. This
 * behavior reads it, and writes it at two moments only, both outside a
 * render: when the caller asks for an item, and right after an item before
 * the frame turned out larger or smaller than its estimate. In the second
 * case the content after that item moved, and the same number of pixels of
 * scroll puts it back before the browser paints. The browser has its own
 * rule for this (scroll anchoring), which not every browser has and which
 * would count the move a second time, so it is switched off on the frame.
 *
 * Sizes are kept by item id. An item that was never on the screen counts
 * with the estimate, so a jump to a far item lands near it, and the pixels
 * that the estimate was wrong by are corrected in the same frame.
 */
function createListWindow<State extends object>(
	context: Pick<PrimitiveContext<any, State, any>, 'store' | 'onDestroy'>,
	options: {
		axis: WindowAxis
		/** The state key with the `ListWindowState`. */
		key: keyof State & string
		enabled: () => boolean
		/** The items in order. A new array means new items. */
		items: () => readonly { id: string }[]
		/**
		 * The size of every item, in pixels: one number for all, or a function
		 * that gives the size of each. Without it, items are measured. Pass the
		 * same function while its answers are the same.
		 */
		size: () => number | ((id: string) => number) | undefined
		/** The size of an item that was not measured yet. */
		estimate: () => number
		/** How many items more than the frame shows are rendered on each side. */
		overscan: () => number
		/** The ids of items that stay rendered wherever the frame is. */
		keep?: () => readonly string[]
		/** How much of the frame other things cover at its edges, such as a sticky header. */
		cover?: () => { start: number; end: number }
		/** Whether the state holds the sizes of the gaps. */
		gaps?: boolean
	},
): ListWindow {
	const axis = options.axis === 'block' ? block : inline
	const known = new Map<string, number>()
	const ids = new WeakMap<Element, string>()
	const elements = new Map<string, HTMLElement>()

	let origin: HTMLElement | undefined
	/** The element that scrolls the items. `undefined` is the page itself. */
	let scroller: HTMLElement | undefined
	/** The parents of the list that can scroll by their style, the nearest first. */
	let candidates: HTMLElement[] = []
	let releaseAnchor: (() => void) | undefined

	/**
	 * Picks the frame: the nearest parent that scrolls the items, or the page.
	 * The style of a parent does not tell that. A wrapper with `overflow-x:
	 * auto`, for a wide table, has the same computed `overflow-y` as a frame
	 * with a height, and it never scrolls the rows. So a parent is the frame
	 * only while its content is longer than itself, and the choice is made
	 * again at each read: items that load later can make a frame scroll.
	 */
	function choose(): void {
		if (!origin) return
		const next = candidates.find(axis.scrolls)
		if (next === scroller && releaseAnchor) return
		scroller = next
		releaseAnchor?.()
		releaseAnchor = holdAnchor(next ?? origin.ownerDocument.documentElement)
	}
	/** The edges of the frame in the list: distances from the start of the first item. */
	let frame = { from: 0, to: FIRST_FRAME }
	let rtl = false
	let focused: string | undefined
	let sizes = 0
	/** An item that the caller asked for, until its place is certain. */
	let target: { id: string; align: RowAlign; sizes: number } | undefined
	let settle = 0
	let destroyed = false

	let kept:
		| {
				items: readonly { id: string }[]
				size: ReturnType<typeof options.size>
				estimate: number
				metrics: RowMetrics
		  }
		| undefined

	function metrics(): RowMetrics {
		const items = options.items()
		const size = options.size()
		const estimate = options.estimate()
		if (!kept || kept.items !== items || kept.size !== size || kept.estimate !== estimate) {
			// Sizes of items that are gone are of no use. The check is rare, so the map stays small.
			if (known.size > items.length * 2 + 1000) {
				const present = new Set(items.map((item) => item.id))
				for (const id of known.keys()) if (!present.has(id)) known.delete(id)
			}
			kept = {
				items,
				size,
				estimate,
				metrics:
					typeof size === 'number'
						? fixedMetrics(items, size)
						: measuredMetrics(items, size ?? estimate, known),
			}
		}
		return kept.metrics
	}

	const current = () => context.store.get()[options.key] as ListWindowState

	/** Reads from the page where the frame is in the list. Returns `false` before the list is on the page. */
	function read(): boolean {
		if (!origin?.isConnected) return false
		const view = origin.ownerDocument.defaultView
		if (!view) return false
		choose()
		rtl = options.axis === 'inline' && isRTL(origin)
		const [start] = axis.edges(origin.getBoundingClientRect(), rtl)
		const [from, to] = scroller ? axis.inside(scroller, rtl) : axis.screen(view, rtl)
		frame = { from: from - start, to: to - start }
		return true
	}

	// A table without a window can render many thousands of rows, and none of
	// them needs a measurement. So items are observed only while the window
	// measures them.
	let observing = false
	function watch(): void {
		const wanted = !destroyed && options.enabled() && options.size() === undefined
		if (wanted === observing) return
		observing = wanted
		if (!itemObserver) return
		if (wanted) for (const el of elements.values()) itemObserver.observe(el)
		else itemObserver.disconnect()
	}

	function segments(state: ListWindowState, measured: RowMetrics): RowWindowPart[] {
		return windowSegments(state, state.keep, measured.count()).map((segment) =>
			segment.kind === 'gap'
				? { ...segment, size: measured.offset(segment.to) - measured.offset(segment.from) }
				: segment,
		)
	}

	/** Works out the items to render from the frame, and writes them to the state when they changed. */
	function update(): void {
		watch()
		if (destroyed || !options.enabled()) return
		const measured = metrics()
		const range = rangeFor(measured, frame.from, frame.to, Math.max(0, options.overscan()))
		const wanted = [...(options.keep?.() ?? []), ...(focused === undefined ? [] : [focused])]
		const keep = [...new Set(wanted.map((id) => measured.indexOf(id)))]
			.filter((index) => index >= 0 && (index < range.start || index >= range.end))
			.sort((a, b) => a - b)
		const next: ListWindowState = { ...range, keep }
		if (options.gaps) {
			next.gaps = segments(next, measured).flatMap((part) =>
				part.kind === 'gap' ? [part.size] : [],
			)
		}
		const now = current()
		const same =
			now.start === next.start &&
			now.end === next.end &&
			now.keep.length === keep.length &&
			now.keep.every((index, position) => index === keep[position]) &&
			(now.gaps?.length ?? 0) === (next.gaps?.length ?? 0) &&
			(now.gaps ?? []).every((size, position) => size === next.gaps?.[position])
		if (!same) context.store.set({ [options.key]: next } as Partial<State>)
	}

	// The browser tells the sizes of items in a step of its own, right before
	// it paints. A renderer that adds items inside that step makes the browser
	// report an error ("ResizeObserver loop"), because the new items cannot be
	// measured in the same step. So the answer to a new size has two parts:
	// the scroll position is corrected at once, which keeps the items in view
	// where they are, and the items to render are worked out in the next frame.
	// The items of `overscan` cover the frame until then.
	let later = 0
	function updateSoon(): void {
		const view = origin?.ownerDocument.defaultView
		if (!view || later) return
		later = view.requestAnimationFrame(() => {
			later = 0
			if (read()) update()
		})
	}

	function scrollBy(pixels: number): void {
		const view = origin?.ownerDocument.defaultView
		if (!pixels || !view) return
		axis.scrollBy(scroller, view, pixels, rtl)
	}

	/** Scrolls so that the target item is where the caller asked for it. `measuring` is true inside the measurement step of the browser. */
	function reach(measuring = false): void {
		if (!target || !read()) return
		const measured = metrics()
		const index = measured.indexOf(target.id)
		if (index < 0) {
			target = undefined
			return
		}
		const covered = options.cover?.()
		const from = frame.from + (covered?.start ?? 0)
		const to = frame.to - (covered?.end ?? 0)
		const start = measured.offset(index)
		const end = start + measured.size(index)
		let move = 0
		if (target.align === 'start') move = start - from
		else if (target.align === 'end') move = end - to
		else if (target.align === 'center') move = (start + end) / 2 - (from + to) / 2
		// The nearest edge. An item larger than the frame shows its start.
		else if (start < from || end - start > to - from) move = start - from
		else if (end > to) move = end - to
		scrollBy(move)
		if (measuring) updateSoon()
		else {
			read()
			update()
		}
		target.sizes = sizes
		// Items that are new on the screen get their real sizes within a frame
		// or two. With no new size after that, the item is where it must be.
		const view = origin?.ownerDocument.defaultView
		if (!view) return
		view.cancelAnimationFrame(settle)
		const asked = target
		settle = view.requestAnimationFrame(() => {
			settle = view.requestAnimationFrame(() => {
				if (target === asked && asked.sizes === sizes) target = undefined
			})
		})
	}

	const Observer = typeof ResizeObserver === 'undefined' ? undefined : ResizeObserver

	const itemObserver =
		Observer &&
		new Observer((entries) => {
			if (destroyed || !options.enabled() || options.size() !== undefined) return
			read()
			const measured = metrics()
			let before = 0
			let changed = false
			for (const entry of entries) {
				const id = ids.get(entry.target)
				if (id === undefined || !entry.target.isConnected) continue
				const index = measured.indexOf(id)
				if (index < 0) continue
				const start = measured.offset(index)
				const delta = measured.measure(id, axis.size(entry.target.getBoundingClientRect()))
				if (!delta) continue
				changed = true
				// The item starts before the frame, so everything in the frame moved by the difference.
				if (start < frame.from) before += delta
			}
			if (!changed) return
			sizes++
			if (target) reach(true)
			else {
				scrollBy(before)
				updateSoon()
			}
		})

	const frameObserver =
		Observer &&
		new Observer(() => {
			if (read()) update()
		})

	const onScroll = () => {
		if (read()) update()
	}
	// A person who scrolls takes the scroll position back from a jump that is
	// not settled yet. The listeners run in the capture phase: a key on a cell
	// can ask for an item, and that request comes after this and stays.
	const onInput = () => {
		target = undefined
	}
	const INPUTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

	function scrollParents(el: HTMLElement): HTMLElement[] {
		const view = el.ownerDocument.defaultView
		const found: HTMLElement[] = []
		for (let parent = el.parentElement; parent && view; parent = parent.parentElement) {
			if (parent === el.ownerDocument.documentElement || parent === el.ownerDocument.body) break
			const overflow = axis.overflow(view.getComputedStyle(parent))
			if (overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay') found.push(parent)
		}
		return found
	}

	// The items, the options or the items to keep can change with the state.
	context.onDestroy(
		context.store.subscribe((liveOnly) => {
			if (!liveOnly) update()
		}),
	)
	context.onDestroy(() => {
		destroyed = true
		itemObserver?.disconnect()
		frameObserver?.disconnect()
	})

	return {
		bindOrigin(el) {
			origin = el
			let leave: (() => void) | undefined
			let left = false
			// A renderer can call this before the element is in the page, and the
			// frame is found from the parents of the element. So the search waits
			// until the element is in the page: for the end of the render that runs
			// now, and else for the first layout of the element.
			const join = () => {
				if (left || leave || !el.isConnected) return
				const view = el.ownerDocument.defaultView
				const parents = scrollParents(el)
				candidates = parents
				// Each of them can be the frame at some time, and so can the page.
				const sources: (HTMLElement | Window)[] = view ? [...parents, view] : parents
				// Listeners of this element alone: the origin can move to an element in
				// another row, which joins before this one leaves.
				const scrolled = () => onScroll()
				const input = () => onInput()
				for (const source of sources) {
					source.addEventListener('scroll', scrolled, { passive: true })
				}
				view?.addEventListener('resize', scrolled, { passive: true })
				for (const name of INPUTS) {
					view?.addEventListener(name, input, { passive: true, capture: true })
				}
				for (const parent of parents) frameObserver?.observe(parent)
				leave = () => {
					for (const source of sources) source.removeEventListener('scroll', scrolled)
					view?.removeEventListener('resize', scrolled)
					for (const name of INPUTS) {
						view?.removeEventListener(name, input, { capture: true })
					}
					// What the window shares stays with an origin that took over.
					if (origin !== el) return
					for (const parent of parents) frameObserver?.unobserve(parent)
					releaseAnchor?.()
					releaseAnchor = undefined
					view?.cancelAnimationFrame(settle)
					view?.cancelAnimationFrame(later)
					later = 0
				}
				if (read()) update()
			}
			const waiting = Observer && new Observer(join)
			waiting?.observe(el)
			join()
			queueMicrotask(join)
			return () => {
				left = true
				waiting?.disconnect()
				leave?.()
				if (origin === el) {
					origin = undefined
					scroller = undefined
					candidates = []
				}
			}
		},
		bindBody(el) {
			const itemOf = (node: EventTarget | null): string | undefined => {
				for (
					let at = node instanceof Element ? node : null;
					at && at !== el;
					at = at.parentElement
				) {
					const id = ids.get(at)
					if (id !== undefined) return id
				}
				return undefined
			}
			const onFocusin = (event: FocusEvent) => {
				const id = itemOf(event.target)
				if (id === focused) return
				focused = id
				update()
			}
			const onFocusout = (event: FocusEvent) => {
				// Focus that goes to another item comes in again through `focusin`.
				if (event.relatedTarget instanceof Node && el.contains(event.relatedTarget)) return
				if (focused === undefined) return
				focused = undefined
				update()
			}
			el.addEventListener('focusin', onFocusin)
			el.addEventListener('focusout', onFocusout)
			return () => {
				el.removeEventListener('focusin', onFocusin)
				el.removeEventListener('focusout', onFocusout)
			}
		},
		bindItem(el, id) {
			ids.set(el, id)
			elements.set(id, el)
			watch()
			if (observing) itemObserver?.observe(el)
			return () => {
				itemObserver?.unobserve(el)
				ids.delete(el)
				if (elements.get(id) === el) elements.delete(id)
			}
		},
		parts() {
			if (!options.enabled()) return undefined
			return segments(current(), metrics())
		},
		refresh() {
			read()
			update()
		},
		rendered: (id) => elements.has(id),
		scrollTo(id, align = 'nearest') {
			if (!options.enabled()) {
				const el = elements.get(id)
				if (!el) return false
				// The cells hold the scroll margin that keeps them clear of the
				// sticky rows, so a cell is what scrolls into view.
				const cell = (options.axis === 'block' && el.firstElementChild) || el
				if (typeof cell.scrollIntoView === 'function') cell.scrollIntoView(axis.intoView(align))
				return true
			}
			if (metrics().indexOf(id) < 0) return false
			target = { id, align, sizes }
			reach()
			return true
		},
	}
}

/**
 * A row window for a real table: of many rows, only those near the scroll
 * frame are rendered, and a spacer row stands in for each run of rows that
 * is not. Heights are measured unless `rowHeight` gives one for every row.
 */
export function createRowWindow<State extends object>(
	context: Pick<PrimitiveContext<any, State, any>, 'store' | 'onDestroy'>,
	options: {
		/** The state key with the `RowWindowState`. */
		key: keyof State & string
		enabled: () => boolean
		/** The rows in order. A new array means new rows. */
		rows: () => readonly { id: string }[]
		/** One height for every row, in pixels. Without it, rows are measured. */
		rowHeight: () => number | undefined
		/** The height of a row that was not measured yet. */
		estimate: () => number
		/** How many rows more than the frame shows are rendered on each side. */
		overscan: () => number
		/** The ids of rows that stay rendered wherever the frame is. */
		keep?: () => readonly string[]
		/** How much of the frame other things cover at its edges, such as a sticky header. */
		cover?: () => { top: number; bottom: number }
	},
): RowWindow {
	const { cover } = options
	const list = createListWindow(context, {
		axis: 'block',
		key: options.key,
		enabled: options.enabled,
		items: options.rows,
		size: options.rowHeight,
		estimate: options.estimate,
		overscan: options.overscan,
		keep: options.keep,
		cover:
			cover &&
			(() => {
				const covered = cover()
				return { start: covered.top, end: covered.bottom }
			}),
	})
	const { bindItem, ...rest } = list
	return { ...rest, bindRow: bindItem }
}

/**
 * A column window for a wide table: of the columns that scroll, only those
 * near the scroll frame are rendered, and each row has a spacer cell for each
 * run of columns that is not. Every column has a known width, so nothing is
 * measured: the widths that the table asks for are the widths on the screen.
 */
export function createColumnWindow<State extends object>(
	context: Pick<PrimitiveContext<any, State, any>, 'store' | 'onDestroy'>,
	options: {
		/** The state key with the `ListWindowState`. */
		key: keyof State & string
		enabled: () => boolean
		/** The columns that scroll, in display order. A new array means new columns. */
		columns: () => readonly { id: string }[]
		/** The width of each column in pixels. Pass the same function while its answers are the same. */
		width: () => (id: string) => number
		/** How many columns more than the frame shows are rendered on each side. */
		overscan: () => number
		/** The ids of columns that stay rendered wherever the frame is. */
		keep?: () => readonly string[]
		/** How much of the frame the pinned columns cover at its start and its end edge. */
		cover?: () => { start: number; end: number }
	},
): ColumnWindow {
	const list = createListWindow(context, {
		axis: 'inline',
		key: options.key,
		enabled: options.enabled,
		items: options.columns,
		size: options.width,
		estimate: () => 0,
		overscan: options.overscan,
		keep: options.keep,
		cover: options.cover,
		gaps: true,
	})
	return {
		bindOrigin: list.bindOrigin,
		bindColumn: list.bindItem,
		parts: list.parts,
		scrollTo: list.scrollTo,
		refresh: list.refresh,
		rendered: list.rendered,
	}
}
