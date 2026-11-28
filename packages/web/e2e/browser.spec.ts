import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('the standalone module upgrades the guide example, sorts and selects by keyboard', async ({
	page,
}) => {
	const guide = await readFile(
		new URL('../../../apps/docs/src/docs/pages/web-components.md', import.meta.url),
		'utf8',
	)
	const example = guide.match(/```html\r?\n([\s\S]*?)\r?\n```/)?.[1]
	if (!example) throw new Error('Expected a complete HTML example in the Web Components guide')
	const script = await readFile(new URL('../dist/table.js', import.meta.url), 'utf8')
	const errors: string[] = []
	page.on('pageerror', (error) => errors.push(error.message))
	await page.route('**/*', async (route) => {
		switch (route.request().url()) {
			case 'http://table.test/':
				return route.fulfill({ contentType: 'text/html', body: example })
			case 'http://table.test/table.js':
				return route.fulfill({ contentType: 'text/javascript', body: script })
			default:
				throw new Error(`Unexpected dependency: ${route.request().url()}`)
		}
	})
	await page.goto('http://table.test/')
	const grid = page.getByRole('grid', { name: 'People' })
	const header = grid.getByRole('columnheader', { name: 'Name' })
	const cells = grid.getByRole('gridcell')
	await expect(cells).toHaveText(['Bea', 'Ada'])
	await page.keyboard.press('Tab')
	await expect(header).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(header).toHaveAttribute('aria-sort', 'ascending')
	await expect(cells).toHaveText(['Ada', 'Bea'])
	await page.keyboard.press('ArrowDown')
	await expect(cells.first()).toBeFocused()
	await page.keyboard.press('Space')
	await expect(grid.getByRole('row', { selected: true })).toHaveText('Ada')
	await expect(page.locator('output')).toHaveText('a')
	expect(errors).toEqual([])
})
