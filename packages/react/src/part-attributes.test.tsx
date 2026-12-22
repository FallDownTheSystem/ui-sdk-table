import { table } from '@ui-sdk-table/core'
import { PartAttributesProvider, type PartAttributes } from '@ui-sdk/react/primitive'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import { Table } from '@ui-sdk-table/react/reference'

const rows = [{ id: 'ada', name: 'Ada' }]
const columns = [{ id: 'name', header: 'Name' }]

const themed: PartAttributes<typeof table> = (slot, props) => ({
	...props,
	className: [`theme-${slot}`, props.className].filter(Boolean).join(' '),
})

test('a provider around the table gives each part its class', () => {
	const host = document.createElement('div')
	host.innerHTML = renderToString(
		<PartAttributesProvider primitive={table} attributes={themed}>
			<Table rows={rows} columns={columns} aria-label="People" />
		</PartAttributesProvider>,
	)
	expect(host.querySelector('table')?.className).toBe('theme-root')
	expect(host.querySelector('tbody tr')?.className).toBe('theme-row')
	expect(host.querySelector('thead th')?.className).toBe('theme-cell')
	expect(host.querySelector('tbody td')?.className).toBe('theme-cell')
	expect(host.querySelector('tbody td')?.getAttribute('role')).toBe('gridcell')
})
