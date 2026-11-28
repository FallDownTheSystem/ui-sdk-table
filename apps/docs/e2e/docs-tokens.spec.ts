import { expect, test } from '@playwright/test'

// Resolved light and dark pairs from apps/docs/app/global.css in vercel-labs/ui at 0049e249.
const palette = {
	light: ['oklch(0.98 0 0)', 'oklch(0.145 0 0)', 'oklch(0.48 0 0)', 'oklch(0.833 0 0)'],
	dark: ['oklch(0.175 0 0)', 'oklch(0.985 0 0)', 'oklch(0.72 0 0)', 'oklch(0.31 0 0)'],
} as const

for (const scheme of ['light', 'dark'] as const) {
	test(`the ${scheme} guide resolves the upstream canvas, ink, subtle and frame tokens`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme: scheme })
		await page.goto('/?page=introduction')
		await expect(
			page.getByRole('article').getByRole('link', { name: 'UI SDK’s behaviors', exact: true }),
		).toHaveAttribute('href', 'https://ui-sdk.dev/docs')
		const colors = await page.evaluate(() => {
			const root = document.documentElement
			const probe = document.createElement('span')
			root.append(probe)
			try {
				return [
					getComputedStyle(root).backgroundColor,
					getComputedStyle(root).color,
					...['--subtle', '--frame'].map((token) => {
						probe.style.color = `var(${token})`
						return getComputedStyle(probe).color
					}),
				]
			} finally {
				probe.remove()
			}
		})
		expect(colors).toEqual(palette[scheme])
	})
}
