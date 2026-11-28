import { applyAttrs, attrs, bind, commit, partState, subscribe } from '@ui-sdk/core/renderer'
import { tableElements } from 'ui-sdk-table-core/elements'
import type { table } from 'ui-sdk-table-core'
import {
	renderReference,
	referenceStructureKeys,
	type PartAttrs,
	type ReferenceContent,
	type ReferenceFactory,
	type ReferenceKind,
	type ReferenceOptions,
	type ReferenceState,
} from 'ui-sdk-table-core/reference'

type Instance = ReturnType<typeof table>
type Item = { kind: ReferenceKind; props: PartAttrs; children?: (state: ReferenceState) => Content }
type Content = ReferenceContent<Item | Node>
export type WebContent = Element | Text | string | null | undefined
const factory: ReferenceFactory<Item | WebContent> = (kind, props, children) => ({
	kind,
	props,
	children,
})
const tags = {
	...tableElements,
	'header-cell': 'th',
	button: 'button',
	colgroup: 'colgroup',
} as const
const partProps = new Set(['value', 'row', 'col', 'index', 'size', 'header', 'colspan', 'rowspan'])

type Entry = {
	node: Node
	update(item: Item | Node | string): void
	destroy(): void
}

function write(el: HTMLElement, name: string, value: unknown, old: unknown) {
	if (name === 'key' || (partProps.has(name) && name !== 'colspan' && name !== 'rowspan')) return
	if (/^on/i.test(name)) {
		const event = name.slice(2).toLowerCase()
		if (typeof old === 'function') el.removeEventListener(event, old as EventListener)
		if (typeof value === 'function') el.addEventListener(event, value as EventListener)
	} else if (value === true || typeof value === 'number' || typeof value === 'string') {
		el.setAttribute(name, value === true ? '' : String(value))
	} else {
		el.removeAttribute(name)
	}
}

function childrenOf(parent: HTMLElement, instance: Instance) {
	let entries = new Map<string, Entry>()
	return {
		update(content: Content) {
			const next = new Map<string, Entry>()
			let at = parent.firstChild
			function visit(item: Content) {
				if (Array.isArray(item)) {
					item.forEach(visit)
					return
				}
				if (item == null) return
				const descriptor = typeof item === 'object' && !(item instanceof Node) ? item : undefined
				const key = JSON.stringify([
					descriptor?.kind ?? typeof item,
					descriptor?.props.key ?? descriptor?.props.value ?? next.size,
				])
				let entry = entries.get(key)
				if (entry && item instanceof Node && entry.node !== item) {
					if (at === entry.node) at = entry.node.nextSibling
					entry.destroy()
					entry = undefined
				}
				entry ??= descriptor
					? elementEntry(instance, descriptor, parent.ownerDocument)
					: {
							node: item instanceof Node ? item : parent.ownerDocument.createTextNode(''),
							update(value) {
								if (typeof value === 'string' && this.node.nodeValue !== value)
									this.node.nodeValue = value
							},
							destroy() {
								this.node.parentNode?.removeChild(this.node)
							},
						}
				next.set(key, entry)
				if (entry.node !== at) {
					if (entry.node.parentNode === parent && typeof parent.moveBefore === 'function')
						parent.moveBefore(entry.node, at)
					else if (
						at &&
						entry.node.parentNode === parent &&
						entry.node.contains(parent.ownerDocument.activeElement)
					) {
						// Older browsers blur a focused subtree on insertBefore. Move its siblings instead.
						const after = entry.node.nextSibling
						while (at && at !== entry.node) {
							const sibling: ChildNode | null = at.nextSibling
							parent.insertBefore(at, after)
							at = sibling
						}
					} else parent.insertBefore(entry.node, at)
				}
				entry.update(item)
				at = entry.node.nextSibling
			}
			visit(content)
			for (const [key, entry] of entries) if (!next.has(key)) entry.destroy()
			entries = next
		},
		destroy() {
			for (const entry of entries.values()) entry.destroy()
			entries.clear()
		},
	}
}

function elementEntry(instance: Instance, initial: Item, doc: Document): Entry {
	const el = doc.createElement(tags[initial.kind])
	const children = childrenOf(el, instance)
	let current = initial
	const slot = initial.kind === 'header-cell' ? 'cell' : initial.kind
	const part =
		slot === 'button' || slot === 'colgroup' ? undefined : instance.part(slot, initial.props)
	let unbind: (() => void) | undefined
	let unsubscribe: (() => void) | undefined
	let previous: PartAttrs = {}
	const render = () => {
		if (part) applyAttrs(el, attrs(part))
		children.update(current.children?.(part ? (partState(part) as ReferenceState) : {}))
	}
	let queued = false
	let disposed = false
	return {
		node: el,
		update(next) {
			if (typeof next === 'string' || next instanceof Node) return
			current = next
			for (const name of Object.keys(previous))
				if (!(name in next.props)) write(el, name, undefined, previous[name])
			for (const [name, value] of Object.entries(next.props))
				if (value !== previous[name]) write(el, name, value, previous[name])
			if (part) {
				if (!unbind) {
					unbind = bind(part, el)
					unsubscribe = subscribe(part, () => {
						if (queued) return
						queued = true
						queueMicrotask(() => {
							if (!disposed && queued) render()
							queued = false
						})
					})
				} else if ([...partProps].some((key) => previous[key] !== next.props[key]))
					commit(part, next.props)
			}
			previous = next.props
			queued = false
			render()
		},
		destroy() {
			disposed = true
			unsubscribe?.()
			children.destroy()
			unbind?.()
			el.remove()
		},
	}
}

export function mountReference(
	el: HTMLElement,
	instance: Instance,
	options: () => Omit<ReferenceOptions<WebContent>, 'shown'>,
) {
	const tree = childrenOf(el, instance)
	const read = () => referenceStructureKeys.map((key) => instance.get()[key])
	let seen = read()
	let live = true
	let pending = false
	const render = () => {
		pending = false
		tree.update(renderReference<Item | WebContent>(instance.api, factory, options()))
	}
	const update = () => {
		if (pending) return
		pending = true
		queueMicrotask(() => {
			if (live && pending) render()
		})
	}
	const stop = instance.subscribe(() => {
		const next = read()
		if (next.some((value, i) => value !== seen[i])) update()
		seen = next
	})
	update()
	return {
		update,
		destroy() {
			live = false
			stop()
			tree.destroy()
		},
	}
}
