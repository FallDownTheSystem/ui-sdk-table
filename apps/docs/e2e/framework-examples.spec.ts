import { expect, test } from '@playwright/test'

for (const framework of ['vue', 'react', 'svelte', 'solid', 'angular', 'web-components']) {
	test(`${framework}: history actions fit on one line on a phone`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 800 })
		await page.addInitScript(
			(id) => localStorage.setItem('ui-sdk-table:setup-framework', id),
			framework,
		)
		await page.goto('/docs/behaviors/undo-and-redo')
		const preview = page.locator('[data-example="undo-and-redo/undo"] .example-preview')
		const actions = preview.getByRole('button', { name: /^(Add a seat|Undo|Redo)$/ })
		await expect(actions).toHaveCount(3)
		const tops = await actions.evaluateAll((buttons) =>
			buttons.map((button) => Math.round(button.getBoundingClientRect().top)),
		)
		expect(new Set(tops).size).toBe(1)
	})
}

for (const [id, label, adapter] of [
	['react', 'React', 'react'],
	['svelte', 'Svelte', 'svelte'],
	['solid', 'Solid', 'solid'],
	['angular', 'Angular', 'angular'],
	['web-components', 'Web Components', 'web'],
] as const) {
	test(`${label} runs its preview, copies its source, and resets its sort`, async ({ page }) => {
		await page.addInitScript(() => {
			// Parallel browser tests share the system clipboard.
			let copied = ''
			Object.defineProperty(navigator, 'clipboard', {
				value: {
					writeText: (text: string) => {
						copied = text
						return Promise.resolve()
					},
					readText: () => Promise.resolve(copied),
				},
			})
		})
		await page.goto('/docs/first-table#add-looks')
		const url = page.url()
		const documentStart = await page.evaluate(() => performance.timeOrigin)
		const example = page.locator('[data-example="first-table/styled"]')
		const framework = page.getByRole('combobox', { name: 'Framework', exact: true })
		await expect(framework).toHaveText('Vue')
		await example.getByRole('tab', { name: 'Code' }).click()
		const source = example.getByRole('tabpanel').locator('pre code')
		await expect(source).toContainText('@ui-sdk-table/vue')
		await framework.click()
		await page.getByRole('option', { name: label, exact: true }).click()
		await expect(source).toContainText(`@ui-sdk-table/${adapter}`)
		await expect(page).toHaveURL(url)
		expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentStart)
		expect(await page.evaluate(() => localStorage.getItem('ui-sdk-table:setup-framework'))).toBe(id)
		await example.getByRole('tab', { name: 'Preview' }).click()
		await expect(example.locator('figcaption')).toContainText(`${label} example.`)
		const preview = example.locator(`[data-preview-framework="${id}"]`)
		const first = preview.getByRole('grid', { name: 'People by score' }).locator('tbody tr').first()
		await expect(first).toContainText('Kofi Mensah')
		await preview.getByRole('button', { name: 'Score' }).click()
		await expect(first).toContainText('Wren Takahashi')
		await example.getByRole('tab', { name: 'Code' }).click()
		await example.getByRole('button', { name: 'Copy code' }).click()
		await expect(example.getByRole('status')).toHaveText('Copied')
		expect(
			(await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n'),
		).toBe(await source.textContent())
		await example.getByRole('tab', { name: 'Preview' }).click()
		await expect(first).toContainText('Wren Takahashi')
		await example.getByRole('button', { name: 'Reset preview' }).click()
		await expect(first).toContainText('Kofi Mensah')
	})
}
