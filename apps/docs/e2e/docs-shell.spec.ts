import { expect, test } from '@playwright/test'

test('title arrows match the real footer neighbours, including at the start of the guide', async ({
	page,
}) => {
	await page.goto('/docs')
	const top = page.getByRole('navigation', { name: 'Adjacent pages' })
	const bottom = page.getByRole('navigation', { name: 'Previous and next' })
	await expect(top.locator('[rel=prev]')).toHaveCount(0)
	await expect(top.locator('[rel=next]')).toHaveAttribute('href', '/docs/installation')
	await top.getByRole('link', { name: 'Next: Installation' }).press('Enter')
	for (const rel of ['prev', 'next']) {
		await expect(top.locator(`[rel=${rel}]`)).toHaveAttribute(
			'href',
			(await bottom.locator(`[rel=${rel}]`).getAttribute('href')) ?? '',
		)
	}
})

test('search uses a compact desktop palette and the keyboard can open the highlighted page', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 })
	await page.goto('/docs/frameworks/vue')
	const trigger = page.getByRole('button', { name: 'Search the docs' })
	await expect(trigger).toBeVisible()
	await page.keyboard.press('ControlOrMeta+k')
	const dialog = page.getByRole('dialog', { name: 'Search the docs' })
	const input = dialog.getByRole('combobox', { name: 'Search pages' })
	await expect(input).toBeFocused()
	await expect(dialog).toHaveCSS('height', '512px')
	await expect(dialog).toHaveCSS('width', '592px')
	await expect(dialog.locator('[data-slot="command-empty"]')).toBeHidden()
	await input.fill('no-page-with-this-title')
	await expect(dialog.getByRole('status')).toContainText('Nothing found')
	await input.fill('formula writer')
	await expect(dialog.getByRole('option', { name: 'A formula writer' })).toBeVisible()
	await input.press('Enter')
	await expect(page).toHaveURL(/\/docs\/data-sheet\/formula-writer$/)
})

test('phone overlays start below the header and close back to their trigger', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 780 })
	await page.goto('/docs/frameworks/solid#install')
	const url = page.url()
	const search = page.getByRole('button', { name: 'Search the docs' })
	await page.getByRole('button', { name: 'Menu', exact: true }).press('Enter')
	await search.click()
	await expect(page.getByRole('dialog', { name: 'Documentation' })).toBeHidden()
	const dialog = page.getByRole('dialog', { name: 'Search the docs' })
	await expect(dialog).toHaveCSS('top', '56px')
	await expect(dialog).toHaveCSS('height', '724px')
	await dialog.getByRole('button', { name: 'Close search' }).click()
	await expect(search).toBeFocused()
	await page.getByRole('button', { name: 'Menu', exact: true }).click()
	const menu = page.getByRole('dialog', { name: 'Documentation' })
	await expect(menu.getByRole('link', { name: 'Solid', exact: true })).toHaveCSS(
		'text-decoration-line',
		'underline',
	)
	const framework = menu.getByRole('combobox', { name: 'Framework', exact: true })
	await expect(framework).toHaveText('Vue')
	await framework.press('Enter')
	await expect(page.getByRole('option', { name: 'React', exact: true })).toBeVisible()
	await expect(page.getByRole('option', { name: /detect/i })).toHaveCount(0)
	await page.keyboard.press('Home')
	await page.keyboard.press('Enter')
	await expect(framework).toHaveText('React')
	await expect(menu.getByRole('link', { name: 'Reference', exact: true })).toHaveAttribute(
		'href',
		'/docs/reference/react',
	)
	await expect(page).toHaveURL(url)
	await menu.getByRole('link', { name: 'React', exact: true }).click()
	await expect(page).toHaveURL(/\/docs\/frameworks\/react$/)
})

test('the footer follows the OS until a reader overrides the scheme and remembers their choice', async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/docs/installation')
	const theme = page.getByRole('group', { name: 'Theme' })
	const header = page.getByRole('banner')
	await expect(theme.getByRole('button', { name: 'System' })).toHaveAttribute(
		'aria-pressed',
		'true',
	)
	await expect(header).toHaveCSS('background-color', 'oklch(0.98 0 0)')
	await theme.getByRole('button', { name: 'Dark' }).press('Enter')
	await expect(header).toHaveCSS('background-color', 'oklch(0.175 0 0)')
	await page.reload()
	await expect(theme.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true')
	await theme.getByRole('button', { name: 'System' }).press('Enter')
	await expect(header).toHaveCSS('background-color', 'oklch(0.98 0 0)')
	await page.emulateMedia({ colorScheme: 'dark' })
	await expect(header).toHaveCSS('background-color', 'oklch(0.175 0 0)')
})
