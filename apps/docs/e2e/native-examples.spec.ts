/// <reference types="node" />
import { addressOf } from '../src/address'
import { existsSync, readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const examples = new URL('../src/docs/examples/', import.meta.url)
const pages = readdirSync(examples, { withFileTypes: true })
	.filter((item) => item.isDirectory())
	.map(({ name }) => ({
		name,
		ids: readdirSync(new URL(`${name}/`, examples))
			.filter((file) => file.endsWith('.vue'))
			.map((file) => `${name}/${file.slice(0, -4)}`)
			// An example written only in Vue has no native variants, and runs in Vue for every framework.
			.filter((id) =>
				existsSync(new URL(`../src/docs/framework-examples/react/${id}.tsx`, import.meta.url)),
			),
	}))

for (const framework of ['react', 'svelte', 'solid', 'angular', 'web-components']) {
	test(`${framework} renders a native grid in every shared feature example`, async ({ page }) => {
		test.setTimeout(180_000)
		const errors: string[] = []
		page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`))
		await page.addInitScript(
			(id) => localStorage.setItem('ui-sdk-table:setup-framework', id),
			framework,
		)
		for (const { name, ids } of pages) {
			if (ids.length === 0) continue
			await page.goto(`/${addressOf(name)}`)
			for (const id of ids) {
				const frame = page.locator(`[data-example="${id}"]`)
				const native = frame.locator(`[data-preview-framework="${framework}"]`)
				await expect(
					native.locator('[role="grid"], [role="treegrid"]').first(),
					`${framework}: ${id}`,
				).toBeVisible()
			}
			expect(errors).toEqual([])
		}
	})
}
