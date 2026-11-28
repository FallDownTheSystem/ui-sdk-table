import { expect, test } from '@playwright/test'

test('the operation poster runs the table actions and resets the instance', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/')
	const poster = page.getByRole('region', { name: 'Operate a table with an agent' })
	const grid = poster.getByRole('grid', { name: 'Print inventory' })
	const rows = grid.locator('tbody tr')
	await expect(rows).toHaveCount(4)
	await poster.getByRole('button', { name: 'Send', exact: true }).click()
	await expect(poster.getByRole('status')).toHaveText('Done. Field notes is selected.')
	await expect(rows).toHaveCount(2)
	await expect(rows.first()).toContainText('Field notes')
	await expect(rows.first()).toHaveAttribute('aria-selected', 'true')
	await poster.getByRole('button', { name: 'Reset', exact: true }).click()
	await expect(rows).toHaveCount(4)
	await expect(grid.locator('[aria-selected=true]')).toHaveCount(0)
})
