import { expect, test, type Locator } from '@playwright/test'

async function rect(locator: Locator) {
	const bounds = await locator.boundingBox()
	if (!bounds) throw new Error(`Missing visible element: ${locator.toString()}`)
	return bounds
}

for (const framework of ['vue', 'react', 'svelte', 'solid', 'angular', 'web-components']) {
	test(`${framework}: preview controls wrap and leave space above and below tables`, async ({
		page,
	}) => {
		await page.addInitScript(
			(id) => localStorage.setItem('ui-sdk-table:setup-framework', id),
			framework,
		)
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 })
			await page.goto('/docs/guides/column-definitions')
			const cities = page.locator('[data-example="column-definitions/layout"] .example-preview')
			const grid = cities.getByRole('grid', { name: 'Cities' })
			const hide = cities.getByRole('button', { name: 'Hide the country' })
			await expect(hide).toBeVisible()
			await expect(async () => {
				const [first, second, third, table] = await Promise.all([
					rect(hide),
					rect(cities.getByRole('button', { name: 'Pin the city' })),
					rect(cities.getByRole('button', { name: 'Reset the widths' })),
					rect(grid),
				])
				expect(second.y).toBeCloseTo(first.y, 0)
				expect(second.x - first.x - first.width).toBeGreaterThanOrEqual(7)
				if (width === 1440) expect(third.y).toBeCloseTo(first.y, 0)
				else expect(third.y - first.y - first.height).toBeGreaterThanOrEqual(7)
				expect(table.y - third.y - third.height).toBeCloseTo(16, 0)
			}).toPass({ timeout: 5000 })

			await page.goto('/docs/guides/pages-and-server-mode')
			const server = page.locator('[data-example="pages-and-server-mode/server"] .example-preview')
			const previous = server.getByRole('button', { name: 'Previous' })
			await expect(previous).toBeVisible()
			await expect(async () => {
				const [table, button] = await Promise.all([rect(server.getByRole('grid')), rect(previous)])
				expect(button.y - table.y - table.height).toBeCloseTo(16, 0)
			}).toPass({ timeout: 5000 })
		}
	})
}
