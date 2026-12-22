import { expect, test } from '@playwright/test'

for (const adapter of ['react', 'svelte', 'solid', 'angular']) {
	test(`${adapter}: navigate, sort, select by stable ID, and unmount`, async ({ page }) => {
		const errors: string[] = []
		page.on('pageerror', (error) => errors.push(error.message))
		await page.goto(`/?adapter=${adapter}`)
		const grid = page.getByRole('grid', { name: 'People' })
		const name = grid.getByRole('columnheader', { name: 'Name' })
		const first = grid.locator('tbody tr').first()
		const inspect = page.getByRole('button', { name: 'Inspect agent registry' })
		const unmount = page.getByRole('button', { name: 'Unmount table' })
		await expect(first.getByRole('gridcell').first()).toHaveText('Lin')
		await inspect.click()
		await expect(page.getByLabel('Registered tables')).toHaveText('1')

		await page.getByRole('button', { name: 'Before table' }).focus()
		await page.keyboard.press('Tab')
		await expect(name).toBeFocused()
		await page.keyboard.press('Enter')
		await expect(name).toHaveAttribute('aria-sort', 'ascending')
		await expect(first.getByRole('gridcell').first()).toHaveText('Ada')
		await page.keyboard.press('ArrowDown')
		await expect(grid.getByRole('gridcell', { name: 'Ada' })).toBeFocused()
		await page.keyboard.press('ArrowRight')
		await expect(grid.getByRole('gridcell', { name: '2' })).toBeFocused()
		await page.keyboard.press('Space')
		await expect(first).toHaveAttribute('aria-selected', 'true')
		await expect(page.getByLabel('Selected row IDs')).toHaveText('p-42')
		await page.keyboard.press('Tab')
		await expect(unmount).toBeFocused()
		await page.keyboard.press('Enter')
		await expect(grid).toHaveCount(0)
		await inspect.click()
		await expect(page.getByLabel('Registered tables')).toHaveText('0')
		expect(errors).toEqual([])
	})

	test(`${adapter}: the authored parts example renders native cells and moves focus`, async ({
		page,
	}) => {
		await page.goto(`/?adapter=${adapter}&parts`)
		const grid = page.getByRole('grid', { name: 'Planets and their moons' })
		await expect(grid.locator('thead th')).toHaveText(['Planet', 'Moons'])
		await expect(grid.locator('tbody tr > td')).toHaveText([
			'Mars',
			'2',
			'Jupiter',
			'95',
			'Saturn',
			'146',
		])
		await page.getByRole('button', { name: 'Before table' }).focus()
		await page.keyboard.press('Tab')
		await expect(grid.getByRole('columnheader', { name: 'Planet' })).toBeFocused()
		await page.keyboard.press('ArrowDown')
		await expect(grid.getByRole('gridcell', { name: 'Mars' })).toBeFocused()
		await page.keyboard.press('ArrowRight')
		await expect(grid.getByRole('gridcell', { name: '2', exact: true })).toBeFocused()
	})

	test(`${adapter}: the column window renders spacers, and End reaches the last column`, async ({
		page,
	}) => {
		const errors: string[] = []
		page.on('pageerror', (error) => errors.push(error.message))
		await page.goto(`/?adapter=${adapter}&wide`)
		const grid = page.getByRole('grid', { name: 'People' })
		await expect(grid).toHaveAttribute('data-column-window', '')
		await expect(grid).toHaveAttribute('aria-colcount', '62')
		await expect(grid.locator('th[data-column="c60"]')).toHaveCount(0)
		expect(await grid.locator('thead th').count()).toBeLessThan(40)
		await expect(grid.locator('col[data-slot="table-col-spacer"]')).not.toHaveCount(0)
		await expect(
			grid.locator('tbody tr').first().locator('[data-slot="table-cell-spacer"]'),
		).not.toHaveCount(0)
		await grid.getByRole('gridcell', { name: 'Lin' }).click()
		await page.keyboard.press('End')
		const last = grid.locator('td[data-column="c60"]').first()
		await expect(last).toBeFocused()
		await expect(last).toHaveText('180')
		await expect(last).toHaveAttribute('aria-colindex', '62')
		expect(errors).toEqual([])
	})
}
