import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('the reference guide sorts, navigates, keeps the active editor and renders totals', async ({
	page,
}) => {
	const guide = await readFile(
		new URL('../../../apps/docs/src/docs/pages/web-components.md', import.meta.url),
		'utf8',
	)
	const example = [...guide.matchAll(/```html\r?\n([\s\S]*?)\r?\n```/g)].find((match) =>
		match[1]?.includes("import './table-reference.js'"),
	)?.[1]
	if (!example) throw new Error('Missing reference table example')
	const script = await readFile(new URL('../dist/table-reference.js', import.meta.url), 'utf8')
	const errors: string[] = []
	page.on('pageerror', (error) => errors.push(error.message))
	await page.route('**/*', (route) => {
		switch (route.request().url()) {
			case 'http://reference.test/':
				return route.fulfill({ contentType: 'text/html', body: example })
			case 'http://reference.test/table-reference.js':
				return route.fulfill({ contentType: 'text/javascript', body: script })
			default:
				throw new Error(`Unexpected dependency: ${route.request().url()}`)
		}
	})
	await page.goto('http://reference.test/')
	const grid = page.getByRole('grid', { name: 'Inventory' })
	const header = grid.getByRole('columnheader', { name: 'Item' })
	await expect(grid.locator('tbody tr').first()).toHaveText('Pens3')
	await expect(grid.locator('tfoot')).toContainText('10')
	await page.keyboard.press('Tab')
	await expect(header).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(header).toHaveAttribute('aria-sort', 'ascending')
	await page.keyboard.press('ArrowDown')
	const cell = grid.getByRole('gridcell', { name: 'Clips', exact: true })
	await expect(cell).toBeFocused()
	await page.keyboard.press('F2')
	const editor = grid.getByRole('textbox')
	await expect(editor).toBeFocused()
	await editor.fill('Binder clips')
	await page.evaluate(() => {
		const el = document.querySelector('ui-reference-table')
		if (el) el.sectionAttrs = { body: { 'data-note': 'counted' } }
	})
	await expect(grid.locator('tbody')).toHaveAttribute('data-note', 'counted')
	await expect(editor).toBeFocused()
	await expect(editor).toHaveValue('Binder clips')
	await page.keyboard.press('Enter')
	await expect(grid.locator('tbody tr').first()).toHaveText('Binder clips7')
	await expect(editor).toHaveCount(0)
	await page.evaluate(() => document.querySelector('ui-reference-table')?.api?.setGroupBy(['item']))
	const grouped = page.getByRole('treegrid', { name: 'Inventory' })
	const group = grouped.locator('tbody tr[data-kind="group"]').first()
	await expect(group).toHaveAttribute('aria-expanded', 'false')
	await group.getByRole('button').click()
	await expect(group).toHaveAttribute('aria-expanded', 'true')
	await expect(grouped.locator('tbody tr[data-kind="row"]')).toHaveCount(1)
	await expect(grouped.locator('tfoot')).toContainText('10')
	expect(errors).toEqual([])
})
