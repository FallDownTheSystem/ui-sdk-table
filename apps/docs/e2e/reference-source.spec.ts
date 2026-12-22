/// <reference types="node" />
import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const frameworks = [
	['Vue', 'vue'],
	['React', 'react'],
	['Svelte', 'svelte'],
	['Solid', 'solid'],
	['Angular', 'angular'],
	['Web Components', 'web'],
] as const

test('the reference viewer displays the selected adapter files and the shared implementation', async ({
	page,
}) => {
	await page.goto('/docs/components/reference-implementation#source-code')
	const url = page.url()
	const tab = page.getByRole('tab', { name: 'Framework source' })
	await expect(tab).toHaveAttribute('aria-selected', 'true')
	const picker = page.getByRole('combobox', { name: 'Framework', exact: true })
	const file = page.getByRole('combobox', { name: 'Source file' })
	const code = page.getByRole('tabpanel').locator('pre code')
	for (const [label, adapter] of frameworks) {
		await picker.click()
		await page.getByRole('option', { name: label, exact: true }).click()
		await expect(file).toContainText(`packages/${adapter}/src/`)
		const path = (await file.innerText()).trim()
		const source = await readFile(new URL(`../../../${path}`, import.meta.url), 'utf8')
		await expect
			.poll(async () => (await code.textContent())?.replaceAll('\r\n', '\n'))
			.toBe(source.replaceAll('\r\n', '\n'))
		expect(
			await code
				.locator('.line > span')
				.evaluateAll(
					(tokens) => new Set(tokens.map((token) => getComputedStyle(token).color)).size,
				),
		).toBeGreaterThan(1)
		await expect(page).toHaveURL(url)
	}
	await tab.focus()
	await page.keyboard.press('ArrowRight')
	await expect(page.getByRole('tab', { name: 'Shared composition' })).toHaveAttribute(
		'aria-selected',
		'true',
	)
	await expect(code).toContainText('buildReference')
	await expect(code).toContainText('renderReference')
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme })
		await expect
			.poll(() =>
				code
					.locator('.line > span')
					.evaluateAll(
						(tokens) => new Set(tokens.map((token) => getComputedStyle(token).color)).size,
					),
			)
			.toBeGreaterThan(1)
	}
})

test('the architecture article switches terminology with the framework, in place', async ({
	page,
}) => {
	await page.goto('/docs/components#two-kinds-of-slot')
	const article = page.getByRole('article')
	const url = page.url()
	for (const [label, adapter] of frameworks) {
		await page.getByRole('combobox', { name: 'Framework', exact: true }).click()
		await page.getByRole('option', { name: label, exact: true }).click()
		await expect(
			article
				.getByRole('link')
				.filter({ visible: true })
				.and(page.locator(`[href$="reference/${adapter === 'web' ? 'web-components' : adapter}"]`))
				.first(),
		).toBeVisible()
		await expect(article).toContainText(
			adapter === 'vue'
				? 'v-model'
				: adapter === 'svelte'
					? 'snippet'
					: adapter === 'web'
						? 'ui-table'
						: 'render',
		)
		if (adapter !== 'vue') await expect(article).not.toContainText('v-model')
		await expect(page).toHaveURL(url)
	}
})
