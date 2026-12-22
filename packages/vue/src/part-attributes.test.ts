import { mount } from '@vue/test-utils'
import { table } from '@ui-sdk-table/core'
import { providePartAttributes } from '@ui-sdk/vue/primitive'
import { expect, test } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Table, type ColumnDef } from './index'

type Person = { id: string; name: string }

const rows: Person[] = [{ id: 'ada', name: 'Ada' }]
const columns: ColumnDef<Person>[] = [{ id: 'name', header: 'Name' }]

test('a component around the table gives each part its class, beside the class of the caller', () => {
	const Theme = defineComponent((_, { slots }) => {
		providePartAttributes(table, (slot, attributes) => ({
			...attributes,
			class: [`theme-${slot}`, attributes.class],
		}))
		return () => slots.default?.()
	})
	const wrapper = mount(() =>
		h(Theme, () =>
			h(Table<Person>, {
				rows,
				columns,
				'aria-label': 'People',
				cellAttrs: () => ({ class: 'own' }),
			}),
		),
	)
	expect(wrapper.get('table').classes()).toEqual(['theme-root'])
	expect(wrapper.get('tbody tr').classes()).toEqual(['theme-row'])
	expect(wrapper.get('thead th').classes()).toEqual(['theme-cell', 'own'])
	expect(wrapper.get('tbody td').classes()).toEqual(['theme-cell', 'own'])
	expect(wrapper.get('tbody td').attributes('role')).toBe('gridcell')
})
