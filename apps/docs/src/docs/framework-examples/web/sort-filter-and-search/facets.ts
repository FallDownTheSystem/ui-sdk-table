import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Shoe = { id: string; model: string; brand: string; color: string }

const shoes: Shoe[] = [
	{ id: 's1', model: 'Trail 2', brand: 'Northway', color: 'Black' },
	{ id: 's2', model: 'Glide', brand: 'Sola', color: 'White' },
	{ id: 's3', model: 'Ridge', brand: 'Northway', color: 'Green' },
	{ id: 's4', model: 'Tempo', brand: 'Sola', color: 'Black' },
	{ id: 's5', model: 'Cloud 9', brand: 'Arc', color: 'White' },
	{ id: 's6', model: 'Summit', brand: 'Northway', color: 'Black' },
]

const columns: ColumnDef<Shoe>[] = [
	{ id: 'model', header: 'Model' },
	{ id: 'brand', header: 'Brand', filter: 'select' },
	{ id: 'color', header: 'Color', filter: 'select' },
]

const LISTS = [
	{ id: 'brand', label: 'Brand' },
	{ id: 'color', label: 'Color' },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Shoe>
	table.setAttribute('aria-label', 'Running shoes')
	table.rows = shoes
	table.columns = columns

	const groups = LISTS.map(({ id, label }) => {
		const group = document.createElement('fieldset')
		const legend = document.createElement('legend')
		legend.textContent = label
		group.append(legend)
		host.append(group)
		return { id, group, buttons: new Map<string, HTMLButtonElement>() }
	})
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		for (const { id, group, buttons } of groups) {
			const values = table.api?.getFacets(id).values ?? []
			const chosen = view.filter.columns?.[id]
			const selected = Array.isArray(chosen) ? chosen : []
			for (const facet of values) {
				const value = String(facet.value)
				let el = buttons.get(value)
				if (!el) {
					el = button('', () => {
						const filter = table.api?.getView().filter.columns?.[id]
						const current: unknown[] = Array.isArray(filter) ? filter : []
						table.api?.setColumnFilter(
							id,
							current.includes(value)
								? current.filter((item) => item !== value)
								: [...current, value],
						)
					})
					buttons.set(value, el)
					group.append(el)
				}
				el.textContent = `${facet.text} (${facet.count})`
				el.setAttribute('aria-pressed', String(selected.includes(value)))
			}
			for (const [value, el] of buttons)
				if (!values.some((facet) => String(facet.value) === value)) {
					el.remove()
					buttons.delete(value)
				}
		}
	}
	update()
	return api.subscribe(update)
}
