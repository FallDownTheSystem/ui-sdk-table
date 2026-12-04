import { expect, type Locator, type Page } from '@playwright/test'
import type { RenderFramework } from '../src/benchmark/render/ids'

// The scene of the render benchmark, as the behaviour test and the
// measurement both drive it: `src/benchmark/render`.

export { renderFrameworkIds as FRAMEWORKS } from '../src/benchmark/render/ids'
export { ROW_HEIGHT } from '../src/benchmark/render/scenario'

/** The column of the scores, as `aria-colindex` counts it. */
export const SCORE = 4

export async function openScene(page: Page, framework: RenderFramework) {
	await page.goto(`/?page=render-${framework}`)
	const table = page.getByRole('grid', { name: 'People' })
	// The row count says that every row came, also on an adapter that renders the body after the root.
	await expect(table).toHaveAttribute('aria-rowcount', '50001')
	await expect(table.locator('tbody tr[aria-rowindex]').first()).toBeVisible()
	return table
}

/** A cell by `aria-rowindex` and `aria-colindex`. Row 1 is the header row. */
export const cell = (table: Locator, row: number, col: number) =>
	table.locator(`tr[aria-rowindex="${row}"] > [aria-colindex="${col}"]`)

export const scoreHeader = (table: Locator) => table.getByRole('button', { name: 'Score' })

export const frameOf = (page: Page) => page.locator('.render-frame')
