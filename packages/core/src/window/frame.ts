/**
 * The parents of an element that can scroll along an axis by their style, the
 * nearest first, up to the page. The style alone does not make a parent the
 * frame: a wrapper with `overflow-x: auto`, for a wide table, has the same
 * computed `overflow-y` as a frame with a height. A reader takes the first
 * whose content is longer than itself, at each read, because rows that load
 * later can make a parent scroll.
 */
export function scrollParents(el: HTMLElement, axis: 'block' | 'inline'): HTMLElement[] {
	const view = el.ownerDocument.defaultView
	const found: HTMLElement[] = []
	for (let parent = el.parentElement; parent && view; parent = parent.parentElement) {
		if (parent === el.ownerDocument.documentElement || parent === el.ownerDocument.body) break
		const style = view.getComputedStyle(parent)
		const overflow = axis === 'block' ? style.overflowY : style.overflowX
		if (overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay') found.push(parent)
	}
	return found
}
