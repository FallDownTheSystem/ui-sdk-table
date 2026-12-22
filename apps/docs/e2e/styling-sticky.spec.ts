import { expect, test, type Locator } from '@playwright/test'
import { contrastOf, installContrast } from './contrast'

for (const framework of ['vue', 'react', 'solid', 'svelte', 'angular', 'web-components']) {
	for (const [width, colorScheme] of [
		[1440, 'dark'],
		[390, 'light'],
	] as const) {
		test(`Styling: ${framework} keeps stations, headings and extremes in view at ${width}px`, async ({
			page,
		}) => {
			await installContrast(page)
			await page.addInitScript(
				(id) => localStorage.setItem('ui-sdk-table:setup-framework', id),
				framework,
			)
			await page.setViewportSize({ width, height: 900 })
			await page.emulateMedia({ colorScheme })
			await page.goto('/docs/guides/styling')
			const log = page.locator('[data-example="styling/sticky"]')
			if (framework !== 'vue')
				await expect(log.locator(`[data-preview-framework="${framework}"]`)).toBeVisible()
			const table = log.getByRole('grid', { name: 'Weather readings' })
			const frame = log.locator('.frame')
			const header = table.getByRole('columnheader', { name: 'Station' })
			const station = table.locator('tbody [data-column="station"]').first()
			const extremes = table.getByRole('gridcell', { name: 'Extremes' })
			await expect(table.locator('tbody tr')).toHaveCount(18)
			await expect(table.locator('tfoot td')).toHaveText(['Extremes', '-6', '20', '12', '38', ''])
			const fits = () => frame.evaluate((el) => el.scrollWidth === el.clientWidth)
			expect(await fits()).toBe(width === 1440)
			const toggle = log.getByRole('button', { name: 'Wide columns' })
			await toggle.focus()
			await toggle.press('Space')
			await expect(toggle).toHaveAttribute('aria-pressed', 'true')
			const xy = (cell: Locator) =>
				cell.evaluate((el) => {
					const { x, y } = el.getBoundingClientRect()
					return [Math.round(x), Math.round(y)]
				})
			const corner = await xy(header),
				foot = await xy(extremes),
				first = await xy(station)
			await frame.evaluate((el) => el.scrollTo({ top: 200, left: 160, behavior: 'instant' }))
			expect(await frame.evaluate((el) => [el.scrollTop, el.scrollLeft])).toEqual([200, 160])
			expect(await xy(header)).toEqual(corner)
			expect(await xy(extremes)).toEqual(foot)
			expect((await xy(station))[0]).toBe(first[0])
			for (const cell of [
				header,
				station,
				extremes,
				table.locator('tbody [data-column="low"]').first(),
				table.locator('tbody [data-column="high"]').first(),
			]) {
				expect(await contrastOf(cell, 'text')).toBeGreaterThanOrEqual(4.5)
			}
			await toggle.press('Space')
			await expect(toggle).toHaveAttribute('aria-pressed', 'false')
			expect(await fits()).toBe(width === 1440)
		})
	}
}
