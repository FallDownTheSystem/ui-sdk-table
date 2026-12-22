import { table } from '@ui-sdk-table/core'
import { providePartAttributes } from '@ui-sdk/web'
import { afterEach, expect, test } from 'vite-plus/test'
import { defineTableElements } from './index'

afterEach(() => document.body.replaceChildren())

test('an element around the table gives each part its class, beside its own', async () => {
	defineTableElements()
	const root = document.createElement('ui-table')
	root.setAttribute('aria-label', 'People')
	root.rows = [{ id: 'ada', name: 'Ada' }]
	root.columns = [{ id: 'name' }]
	root.innerHTML = `<ui-table-body><ui-table-row value="ada" index="0">
		<ui-table-cell value="ada-name" row="0" col="0" class="own">Ada</ui-table-cell>
	</ui-table-row></ui-table-body>`
	const stop = providePartAttributes(document.body, table, (slot) => ({ class: `theme-${slot}` }))
	document.body.append(root)
	await new Promise<void>((resolve) => setTimeout(resolve, 0))
	const cell = root.querySelector('ui-table-cell')
	expect(root.classList.contains('theme-root')).toBe(true)
	expect(root.querySelector('ui-table-row')?.classList.contains('theme-row')).toBe(true)
	expect([...(cell?.classList ?? [])].sort()).toEqual(['own', 'theme-cell'])
	stop()
	expect([...(cell?.classList ?? [])]).toEqual(['own'])
})
