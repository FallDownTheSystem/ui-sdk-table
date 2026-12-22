import { ApplicationRef, effect, ErrorHandler, inject, NgZone } from '@angular/core'
import type { PrimitiveHandle } from '@ui-sdk/angular/primitive'
import type { table } from '@ui-sdk-table/core'

/**
 * Renders in the task of the event that opened an editor, closed one or moved
 * the active cell. Without Zone.js, Angular renders up to a frame later, and
 * the keys that a person types meanwhile reach the cell and not its editor.
 * With Zone.js, Angular renders at the end of each event itself.
 */
export function renderBeforeNextKey(handle: PrimitiveHandle<typeof table>) {
	// Without Zone.js, Angular gives a zone of another class.
	if (inject(NgZone) instanceof NgZone) return
	const app = inject(ApplicationRef)
	const errors = inject(ErrorHandler)
	let queued = false
	function render() {
		queued = false
		if (app.destroyed) return
		try {
			app.tick()
		} catch (error) {
			errors.handleError(error)
		}
	}
	effect((onCleanup) => {
		const { instance } = handle
		// The editor and the active cell decide which element gets the next key.
		let { active, editing } = instance.get()
		onCleanup(
			instance.subscribe(() => {
				const next = instance.get()
				if (next.active === active && next.editing === editing) return
				;({ active, editing } = next)
				if (queued) return
				queued = true
				queueMicrotask(render)
			}),
		)
	})
}
