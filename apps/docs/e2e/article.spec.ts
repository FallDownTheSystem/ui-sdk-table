import { expect, test } from '@playwright/test'

test('a prompt and an untitled fence copy their own text, not the toolbar or line numbers', async ({
	page,
	context,
}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write'])
	await page.goto('/?page=introduction')
	const frame = page.locator('[data-code-frame]:has([data-prompt-bar])').first()
	const copy = frame.getByRole('button', { name: 'Copy Prompt' })
	await copy.focus()
	await page.keyboard.press('Enter')
	await expect(frame.getByRole('status')).toHaveText('Copied')
	expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')).toBe(
		await frame.locator('pre').textContent(),
	)
	await expect(copy).toBeVisible()
	await page.goto('/?page=installation')
	const fence = page.locator('.code-block:has([data-copy-float])').first()
	await fence.getByRole('button', { name: 'Copy code' }).click()
	await expect(fence.getByRole('status')).toHaveText('Copied')
	expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')).toBe(
		await fence.locator('pre').textContent(),
	)
})

test('example tabs share their height, switch tools and keep the sort until Reset preview', async ({
	page,
	context,
}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write'])
	await page.goto('/?page=first-table')
	const figure = page.locator('figure[data-example="first-table/people"]')
	const panels = figure.locator('.example-panels')
	await expect(figure.getByRole('tabpanel')).toHaveCount(1)
	await expect(figure.locator('.example-code')).toBeHidden()
	const tbody = figure.locator('tbody')
	await expect(tbody.locator('tr').first()).toContainText('Ines Moreau')
	await figure.getByRole('button', { name: 'Score' }).click()
	const sorted = await tbody.locator('tr').first().innerText()
	expect(sorted).not.toContain('Ines Moreau')
	const height = await panels.evaluate((el) => el.clientHeight)
	await figure.getByRole('tab', { name: 'Preview' }).focus()
	await page.keyboard.press('ArrowRight')
	await expect(figure.getByRole('tab', { name: 'Code' })).toBeFocused()
	await expect(figure.getByRole('tabpanel')).toHaveCount(1)
	await expect(figure.locator('.example-stage')).toBeHidden()
	await expect(figure.getByRole('button', { name: 'Reset preview' })).toHaveCount(0)
	await expect(figure.locator('.example-file')).toContainText('people.vue')
	await figure.getByRole('button', { name: 'Copy code' }).click()
	await expect(figure.getByRole('status')).toHaveText('Copied')
	expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')).toBe(
		await figure.locator('pre').textContent(),
	)
	expect(await panels.evaluate((el) => el.clientHeight)).toBe(height)
	await figure.getByRole('tab', { name: 'Preview' }).click()
	expect(await tbody.locator('tr').first().innerText()).toBe(sorted)
	await figure.getByRole('button', { name: 'Reset preview' }).click()
	await expect(tbody.locator('tr').first()).toContainText('Ines Moreau')
	const help = figure.getByRole('button', { name: 'About these examples' })
	await help.focus()
	await page.keyboard.press('Enter')
	await expect(page.getByRole('dialog', { name: 'Just the essentials' })).toBeVisible()
	await page.keyboard.press('Escape')
	await expect(help).toBeFocused()
})
