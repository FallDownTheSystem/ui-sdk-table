import { expect, test } from '@playwright/test'

test('the Agents guide distinguishes building a table from connecting to one', async ({ page }) => {
	await page.goto('/?page=agents')
	const article = page.getByRole('article')
	await article.getByRole('link', { name: 'Skills', exact: true }).click()
	await expect(article.getByRole('heading', { name: 'Skills', level: 1 })).toBeVisible()
	await expect(
		page
			.getByRole('navigation', { name: 'Docs' })
			.getByRole('link', { name: 'Skills', exact: true }),
	).toHaveAttribute('aria-current', 'page')
	await expect(article).toContainText(
		'npx skills@latest add FallDownTheSystem/ui-sdk-table --skill ui-sdk-table',
	)
	await expect(article.getByRole('link', { name: 'Connect an agent' })).toHaveAttribute(
		'href',
		'https://ui-sdk.dev/docs/agents/connect-an-agent',
	)
	await article.getByRole('link', { name: 'table actions example' }).click()
	await expect(article.getByRole('heading', { name: 'Connect an agent' })).toBeVisible()
})
