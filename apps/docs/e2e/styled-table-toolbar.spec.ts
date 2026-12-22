import { expect, test } from '@playwright/test'

for (const framework of ['vue', 'react', 'svelte', 'solid', 'angular', 'web-components']) {
	for (const colorScheme of ['light', 'dark'] as const) {
		test(`${framework}: the book toolbar and pager fit at both widths in ${colorScheme}`, async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme })
			await page.addInitScript(
				(id) => localStorage.setItem('ui-sdk-table:setup-framework', id),
				framework,
			)
			await page.goto('/docs/guides/styled-table')
			const example = page.locator('[data-example="styled-table/toolbar"]')
			const toolbar = example.getByRole('toolbar', { name: 'Books' })
			const table = example.getByRole('grid', { name: 'Books' })
			const pager = example.getByRole('navigation', { name: 'Pages of the books' })
			const next = pager.getByRole('button', { name: 'Next' })
			for (const width of [390, 1440]) {
				await page.setViewportSize({ width, height: 900 })
				for (const name of ['Author', 'Year']) {
					const box = toolbar.getByRole('checkbox', { name, exact: true })
					await expect(box).toBeChecked()
					const icon = box.locator('svg[aria-hidden="true"]')
					await expect(icon).toBeVisible()
					// The page lays itself out again a frame after a new viewport size, so
					// the first read can still hold the place of the old size.
					await expect
						.poll(async () => {
							const outer = await box.boundingBox()
							const inner = await icon.boundingBox()
							if (!outer || !inner) throw new Error('Missing checkbox or indicator')
							return Math.max(
								Math.abs(inner.x + inner.width / 2 - (outer.x + outer.width / 2)),
								Math.abs(inner.y + inner.height / 2 - (outer.y + outer.height / 2)),
							)
						})
						.toBeLessThan(0.5)
					await box.click()
					await expect(table.getByRole('columnheader', { name, exact: true })).toHaveCount(0)
					await expect(icon).toBeHidden()
					await box.press('Space')
					await expect(table.getByRole('columnheader', { name, exact: true })).toBeVisible()
				}
				const grid = await table.boundingBox()
				const end = await next.boundingBox()
				if (!grid || !end) throw new Error('Missing table or pager')
				expect(end.x + end.width).toBeCloseTo(grid.x + grid.width, 0)
				expect(end.y - grid.y - grid.height).toBeGreaterThanOrEqual(12)
				expect(grid.x + grid.width).toBeLessThanOrEqual(width)
				await next.click()
				await expect(pager.getByRole('status')).toHaveText('Page 2 of 3')
				await pager.getByRole('button', { name: 'Previous' }).click()
			}
		})
	}
}
