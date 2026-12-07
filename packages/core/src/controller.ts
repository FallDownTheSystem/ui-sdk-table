import { createController } from '@ui-sdk/core'
import type { TableController } from './table'

type Listener = (changed: readonly string[]) => void

/**
 * A handle to a table for code outside it. Pass it as the `controller` prop;
 * then call `sortBy`, `setSearch`, `select` and the other methods on it.
 * Before a table is attached, a call does nothing and answers `undefined`.
 *
 * `subscribe` works at any time, also before the table exists: the listener
 * runs with no key (`[]`) when a table attaches and when it detaches, and with
 * the changed keys after each change in between. After a detach, `getView()`
 * answers `undefined` until the next table attaches. The answer is the
 * function that stops the listener.
 */
export function createTableController(): TableController {
	const inner = createController<TableController>()
	// UI SDK calls a listener without an argument when a table attaches or detaches.
	const subscribe = (listener: Listener) => {
		if (typeof listener !== 'function') throw new Error('`subscribe` takes a function.')
		return inner.subscribe((changed?: readonly string[]) => listener(changed ?? []))
	}
	return new Proxy(inner, {
		get: (target, key, receiver) =>
			key === 'subscribe' ? subscribe : (Reflect.get(target, key, receiver) as unknown),
	})
}
