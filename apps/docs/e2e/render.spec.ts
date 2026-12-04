import { expect, test } from '@playwright/test'
import {
	cell,
	FRAMEWORKS,
	frameOf,
	openScene,
	ROW_HEIGHT,
	SCORE,
	scoreHeader,
} from './render-scene'

// The scenes of the render benchmark (`render.bench.ts`) do what it measures,
// with the same rows in the page on every adapter, so its numbers compare.

for (const framework of FRAMEWORKS) {
	test(`the ${framework} scene scrolls, edits and sorts 50,000 rows`, async ({ page }) => {
		const table = await openScene(page, framework)
		await expect(table.locator('tbody tr')).toHaveCount(25)
		await expect(table.locator('tr[aria-rowindex="2"]')).toHaveText(
			'Finn BrooksDesignFinland44.73Feb 8, 2011',
		)

		// Row 25,000 of the data is the row of index 25,002: the header row is 1.
		await frameOf(page).evaluate((frame, top) => frame.scrollTo({ top }), 25_000 * ROW_HEIGHT)
		await expect(table.locator('tr[aria-rowindex="25002"]')).toBeVisible()
		await frameOf(page).evaluate((frame) => frame.scrollTo({ top: 0 }))

		const score = cell(table, 2, SCORE)
		await score.click()
		await page.keyboard.type('12.25')
		await page.keyboard.press('Enter')
		await expect(table.locator('[data-slot="table-editor"]')).toHaveCount(0)
		await expect(score).toHaveText('12.25')

		await scoreHeader(table).click()
		await expect(table.getByRole('columnheader', { name: 'Score' })).toHaveAttribute(
			'aria-sort',
			'ascending',
		)
		const first = Number(await cell(table, 2, SCORE).innerText())
		const second = Number(await cell(table, 3, SCORE).innerText())
		expect(first).toBeLessThanOrEqual(second)
	})
}
