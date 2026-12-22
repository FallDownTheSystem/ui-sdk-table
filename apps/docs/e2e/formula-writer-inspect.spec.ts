import { expect, test } from '@playwright/test'

for (const framework of ['vue', 'react', 'svelte', 'solid', 'angular', 'web-components']) {
	test(`${framework}: inspecting a formula does not start a reference pick`, async ({ page }) => {
		await page.addInitScript(
			(id) => localStorage.setItem('ui-sdk-table:setup-framework', id),
			framework,
		)
		await page.goto('/docs/data-sheet/formula-writer')
		const preview = page.locator('.example-preview')
		const grid = preview.getByRole('grid', { name: 'An order with a formula writer' })
		const totals = grid.locator('tbody td[data-column="total"]')
		const d3 = totals.nth(2),
			d2 = totals.nth(1)
		const address = preview.getByTestId('address')
		const field = preview.getByRole('textbox', { name: 'Formula of the active cell' })
		await d3.click()
		await expect(address).toHaveText('D3')
		await expect(field).toHaveValue(/^=/)
		const original = await field.inputValue()
		await d2.click()
		await expect(address).toHaveText('D2')
		await expect(preview).not.toContainText('Picked D2')
		await d3.click()
		await expect(field).toHaveValue(original)
		await field.click()
		await d2.click()
		await expect(address).toHaveText('D2')
		await d3.click()
		await field.fill('=')
		await d2.click()
		await expect(field).toBeFocused()
		await expect(field).toHaveValue('=D2')
		await expect(address).toHaveText('D3')
		await field.press('Escape')
		await d2.click()
		await expect(address).toHaveText('D2')
		await d3.click()
		await expect(field).toHaveValue(original)
	})
}
