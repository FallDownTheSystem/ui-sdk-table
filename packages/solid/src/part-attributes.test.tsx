import { render } from '@solidjs/web'
import { table } from '@ui-sdk-table/core'
import { PartAttributesProvider } from '@ui-sdk/solid/primitive'
import { flush } from 'solid-js'
import { expect, test } from 'vite-plus/test'
import { Table } from '@ui-sdk-table/solid/reference'

const rows = [{ id: 'ada', name: 'Ada' }]
const columns = [{ id: 'name', header: 'Name' }]

test('a provider around the table gives each part its class', () => {
	const host = document.body.appendChild(document.createElement('div'))
	const dispose = render(
		() => (
			<PartAttributesProvider
				primitive={table}
				attributes={(slot, given) => ({ ...given, class: [`theme-${slot}`, given.class] })}
			>
				<Table rows={rows} columns={columns} aria-label="People" />
			</PartAttributesProvider>
		),
		host,
	)
	try {
		flush()
		expect(host.querySelector('table')?.className).toBe('theme-root')
		expect(host.querySelector('tbody tr')?.className).toBe('theme-row')
		expect(host.querySelector('thead th')?.className).toBe('theme-cell')
		expect(host.querySelector('tbody td')?.className).toBe('theme-cell')
		expect(host.querySelector('tbody td')?.getAttribute('role')).toBe('gridcell')
	} finally {
		dispose()
		host.remove()
	}
})
