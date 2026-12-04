import { createParts, type Parts } from '@ui-sdk/web'
import { table, type TableController } from '@ui-sdk-table/core'
import type { ReferenceSlots, TableAttrsProps } from '@ui-sdk-table/core/reference'
import type { TableElement, TableElementApi } from './index'
import { mountReference, type WebContent } from './reference-dom'

export type ReferenceTableElement<Row = unknown> = Omit<TableElement<Row>, 'api'> &
	TableAttrsProps<Row> & {
		readonly api?: TableController & TableElementApi
		renderers?: ReferenceSlots<Row, WebContent>
	}

declare global {
	interface HTMLElementTagNameMap {
		'ui-reference-table': ReferenceTableElement
	}
}

type View = ReturnType<typeof mountReference>
const views = new WeakMap<
	HTMLElement,
	{ instance: ReturnType<typeof table>; view: View; generation: number }
>()

// Named by its one slot: the options of the root hold the whole type of `table`.
export function defineReferenceTable(): Parts<{ root: unknown }> {
	return createParts(table, {
		root: {
			tag: 'ui-reference-table',
			display: 'table',
			kinds: { controller: null },
			defaults: { groupTotals: true, sortChildren: true },
			properties: ['renderers', 'rowAttrs', 'cellAttrs', 'sectionAttrs'],
			render(host, instance) {
				const el = host as ReferenceTableElement
				let record = views.get(el)
				if (record?.instance !== instance) {
					record?.view.destroy()
					const view = mountReference(el, instance, () => ({
						slots: el.renderers,
						rowAttrs: el.rowAttrs,
						cellAttrs: el.cellAttrs,
						sectionAttrs: el.sectionAttrs,
					}))
					record = { instance, view, generation: 0 }
					views.set(el, record)
					Object.defineProperty(el, 'api', {
						configurable: true,
						get: () => (el.isConnected ? views.get(el)?.instance.api : undefined),
					})
				} else record.view.update()
				const generation = ++record.generation
				return () => {
					// The SDK runs cleanup both before the next property update and on disconnect.
					queueMicrotask(() => {
						if (views.get(el) !== record || record.generation !== generation) return
						record.view.destroy()
						views.delete(el)
					})
				}
			},
		},
	})
}
