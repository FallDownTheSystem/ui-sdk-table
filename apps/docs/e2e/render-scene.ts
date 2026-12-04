import { expect, type Locator, type Page } from '@playwright/test'
import { LABEL, ROW_COUNT, type RenderFramework } from '../src/benchmark/render/ids'

// The scene of the render benchmark, as the behaviour test and the
// measurement both drive it: `src/benchmark/render`.

export { renderFrameworkIds as FRAMEWORKS, ROW_HEIGHT } from '../src/benchmark/render/ids'

/** The column of the scores, as `aria-colindex` counts it. */
export const SCORE = 4

export async function openScene(page: Page, framework: RenderFramework) {
	await page.goto(`/?page=render-${framework}`)
	const table = page.getByRole('grid', { name: LABEL })
	// The row count (the header row is one) says that every row came, also on
	// an adapter that renders the body after the root.
	await expect(table).toHaveAttribute('aria-rowcount', String(ROW_COUNT + 1))
	await expect(table.locator('tbody tr[aria-rowindex]').first()).toBeVisible()
	return table
}

/**
 * A cell by `aria-rowindex` and `aria-colindex`. Row 1 is the header row. A
 * selector, so the measurement can find the cell inside the page too.
 */
export const cellSelector = (row: number, col: number) =>
	`tr[aria-rowindex="${row}"] > [aria-colindex="${col}"]`

export const cell = (table: Locator, row: number, col: number) =>
	table.locator(cellSelector(row, col))

/** The field of the cell editor. */
export const EDITOR = '[data-slot="table-editor"]'

/** The header cell of the scores, which holds the sort state in `aria-sort`. */
export const scoreColumn = (table: Locator) => cell(table, 1, SCORE)

/** The button of the header Score, which sorts. */
export const scoreSort = (table: Locator) =>
	scoreColumn(table).getByRole('button', { name: 'Score' })

export const frameOf = (page: Page) => page.locator('.render-frame')
