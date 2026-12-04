import { expect, test } from '@playwright/test'

test('Components leads from the parts list to individual component docs', async ({ page }) => {
	await page.goto('/docs/components')
	const article = page.getByRole('article')
	const parts = article.getByRole('table').first()
	await expect(parts.locator('a[href^="./components/"]')).toHaveCount(17)
	await parts.getByRole('link', { name: 'TableHeaderCell', exact: true }).click()
	await expect(page).toHaveURL(/\/docs\/components\/header-cell$/)
	await page.getByRole('combobox', { name: 'Framework', exact: true }).click()
	await page.getByRole('option', { name: 'React', exact: true }).click()
	await expect(article).toContainText('@ui-sdk-table/react')
	await expect(article).toContainText('columnheader')
	await expect(article.locator('a[href="../reference/react"]').first()).toBeVisible()
})
