import { expect, test, type Locator, type Page } from '@playwright/test'

test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

async function open(page: Page, query = '') {
	await page.goto(`/?page=wide${query}`)
	// Rows in groups make a tree grid.
	const table = page.getByRole(query.includes('group') ? 'treegrid' : 'grid', { name: 'Readings' })
	await expect(table).toBeVisible()
	return table
}

const scroller = (page: Page) => page.getByTestId('scroller')
/** The cells of a row of the grid that are in the page, by their `aria-colindex`. */
const columnsOf = (table: Locator, row: number) =>
	table
		.locator(`tr[aria-rowindex="${row}"] > [aria-colindex]`)
		.evaluateAll((cells) => cells.map((cell) => Number(cell.getAttribute('aria-colindex'))))
const cell = (table: Locator, row: number, col: number) =>
	table.locator(`tr[aria-rowindex="${row}"] > [aria-colindex="${col}"]`)

test('only the columns near the frame are in the page, and a scroll sideways renders the others', async ({
	page,
}) => {
	const table = await open(page)
	// The station, 200 days and the total.
	await expect(table).toHaveAttribute('aria-colcount', '202')
	await expect(table).toHaveAttribute('data-column-window', '')
	const first = await columnsOf(table, 1)
	expect(first.length).toBeLessThan(20)
	expect(first.slice(0, 3)).toEqual([1, 2, 3])
	// Each row has the same columns, and a spacer for the columns that are not rendered.
	expect(await columnsOf(table, 2)).toEqual(first)
	const spacers = table.locator('tr[aria-rowindex="2"] > [data-slot="table-cell-spacer"]')
	await expect(spacers).toHaveCount(2)
	await expect(spacers.last()).toHaveAttribute('aria-hidden', 'true')
	// The table is as wide as all its columns: 160 + 200 × 150 + 110 pixels.
	const width = await scroller(page).evaluate((el) => el.scrollWidth)
	expect(width).toBeGreaterThanOrEqual(160 + 200 * 150 + 110)
	expect(width).toBeLessThan(160 + 200 * 150 + 110 + 40)

	// Day 100 starts 160 + 99 × 150 pixels from the start.
	await scroller(page).evaluate((el) => (el.scrollLeft = 160 + 99 * 150))
	await expect(cell(table, 1, 101)).toBeVisible()
	const later = await columnsOf(table, 2)
	expect(later).toContain(101)
	expect(later).not.toContain(2)
	expect(later.length).toBeLessThan(20)
	// The cell of day 100 stands where the frame starts.
	const frame = await scroller(page).boundingBox()
	const box = await cell(table, 2, 101).boundingBox()
	expect(Math.round((box?.x ?? 0) - (frame?.x ?? 0))).toBeLessThanOrEqual(1)
	await expect(cell(table, 2, 101)).toHaveText('10.00')
})

/** Whether a cell is inside the frame, from its start edge to its end edge. */
async function inFrame(page: Page, target: Locator) {
	const frame = await scroller(page).boundingBox()
	const box = await target.boundingBox()
	if (!frame || !box) return false
	return box.x >= frame.x - 1 && box.x + box.width <= frame.x + frame.width + 1
}

test('the arrow keys, Home, End and Control with End reach columns that are not rendered', async ({
	page,
}) => {
	const table = await open(page)
	await cell(table, 2, 2).click()
	await expect(cell(table, 2, 2)).toBeFocused()
	// The frame shows about ten columns: twenty steps go past its edge.
	for (let step = 0; step < 20; step++) await page.keyboard.press('ArrowRight')
	await expect(cell(table, 2, 22)).toBeFocused()
	expect(await inFrame(page, cell(table, 2, 22))).toBe(true)
	expect(await columnsOf(table, 2)).not.toContain(2)

	await page.keyboard.press('End')
	await expect(cell(table, 2, 202)).toBeFocused()
	expect(await inFrame(page, cell(table, 2, 202))).toBe(true)
	expect((await columnsOf(table, 2)).length).toBeLessThan(20)

	await page.keyboard.press('Home')
	await expect(cell(table, 2, 1)).toBeFocused()
	expect(await scroller(page).evaluate((el) => el.scrollLeft)).toBe(0)

	await page.keyboard.press('Control+End')
	// The header row and 2,000 rows.
	await expect(cell(table, 2001, 202)).toBeFocused()
	expect(await inFrame(page, cell(table, 2001, 202))).toBe(true)
	await page.keyboard.press('Control+Home')
	await expect(cell(table, 1, 1)).toBeFocused()
})

test('the column of the active cell stays in the page, so Tab comes back to it after a scroll', async ({
	page,
}) => {
	const table = await open(page)
	await cell(table, 3, 4).click()
	await expect(cell(table, 3, 4)).toBeFocused()
	await scroller(page).evaluate((el) => (el.scrollLeft = 12000))
	await expect.poll(() => columnsOf(table, 3)).toContain(82)
	// The active cell is far out of the frame, and still in the page.
	await expect(cell(table, 3, 4)).toHaveAttribute('tabindex', '0')
	await page.keyboard.press('Tab')
	await expect(table.locator(':focus')).toHaveCount(0)
	await page.keyboard.press('Shift+Tab')
	await expect(cell(table, 3, 4)).toBeFocused()
	// An arrow goes on from the active cell, and its column scrolls back into view.
	await page.keyboard.press('ArrowRight')
	await expect(cell(table, 3, 5)).toBeFocused()
	expect(await inFrame(page, cell(table, 3, 5))).toBe(true)
})

test('before the first focus, a scroll sideways keeps the tab stop of the table', async ({
	page,
}) => {
	const table = await open(page)
	await scroller(page).evaluate((el) => (el.scrollLeft = 12000))
	await expect.poll(() => columnsOf(table, 2)).toContain(82)
	// No cell was active yet: the tab stop is the first cell, whose column is far out of the frame.
	await expect(cell(table, 1, 1)).toHaveAttribute('tabindex', '0')
	await page.getByRole('checkbox', { name: 'Column window' }).focus()
	await page.keyboard.press('Tab')
	await expect(cell(table, 1, 1)).toBeFocused()
	await page.keyboard.press('ArrowRight')
	await expect(cell(table, 1, 2)).toBeFocused()
	expect(await inFrame(page, cell(table, 1, 2))).toBe(true)
})

test('a range that grows past the rendered columns copies every value', async ({ page }) => {
	const table = await open(page)
	await cell(table, 2, 2).click()
	await page.keyboard.press('Shift+End')
	await page.keyboard.press('Shift+ArrowDown')
	await expect(cell(table, 3, 202)).toHaveAttribute('aria-selected', 'true')
	await page.keyboard.press('Control+c')
	const lines = (await page.evaluate(() => navigator.clipboard.readText())).split('\n')
	expect(lines).toHaveLength(2)
	// 200 days and the total, of station 0 and station 1, as values and not as the screen shows them.
	const first = lines[0]?.split('\t') ?? []
	expect(first).toHaveLength(201)
	expect(first[99]).toBe('10')
	expect(lines[1]?.split('\t')[0]).toBe('2')
})

test('a column picked up by the keys moves past the rendered columns and keeps focus', async ({
	page,
}) => {
	const table = await open(page)
	const header = cell(table, 1, 3)
	await expect(header).toHaveAttribute('data-column', 'd2')
	await header.focus()
	await page.keyboard.press('Space')
	for (let step = 0; step < 30; step++) await page.keyboard.press('ArrowRight')
	await page.keyboard.press('Space')
	// The column stays in the page while it moves out of the rendered columns, and keeps focus.
	const moved = table.locator('th[data-column="d2"]')
	await expect(moved).toHaveAttribute('aria-colindex', '33')
	await expect(moved).toBeFocused()
	// The active cell went with it: the next arrow goes to its new neighbour, into view.
	await page.keyboard.press('ArrowLeft')
	const neighbour = cell(table, 1, 32)
	await expect(neighbour).toBeFocused()
	await expect(neighbour).toHaveAttribute('data-column', 'd32')
	expect(await inFrame(page, neighbour)).toBe(true)
})

/**
 * How many columns of the markup each row covers, by its `aria-rowindex`:
 * the spans of its elements, with a column that a header cell above covers
 * by its `rowspan`. Every row must cover every `col` of the `colgroup`.
 */
const widths = (table: Locator) =>
	table.evaluate((root) => {
		const rows = [...root.querySelectorAll<HTMLTableRowElement>('tr[aria-rowindex]')]
		return {
			cols: root.querySelectorAll('colgroup > col').length,
			rows: rows.map(
				(row) => [...row.cells].reduce((sum, cell) => sum + (cell.colSpan || 1), 0) + offsetOf(row),
			),
		}
		/** Columns at the start of a row that header cells of the rows above cover. */
		function offsetOf(row: HTMLTableRowElement): number {
			let covered = 0
			for (let above = row.previousElementSibling; above; above = above.previousElementSibling) {
				for (const cell of (above as HTMLTableRowElement).cells) {
					if (cell.rowSpan > 1) covered += cell.colSpan || 1
				}
			}
			return covered
		}
	})

test('header groups and pinned columns keep the columns of every row in line', async ({ page }) => {
	const table = await open(page, '&pin&months')
	const month = table.getByRole('columnheader', { name: 'Month 2' })
	// Station and Total stand beside the months, so the header has two rows.
	await expect(table.locator('thead tr')).toHaveCount(2)
	for (const left of [0, 160 + 40 * 150, 160 + 199 * 150]) {
		await scroller(page).evaluate((el, to) => (el.scrollLeft = to), left)
		await expect
			.poll(async () => {
				const { cols, rows } = await widths(table)
				return rows.filter((width) => width !== cols).length ? { cols, rows } : true
			})
			.toBe(true)
		// The pinned columns stay at their edges wherever the frame is.
		await expect(table.getByRole('columnheader', { name: 'Station' })).toBeVisible()
		expect(await inFrame(page, table.getByRole('columnheader', { name: 'Station' }))).toBe(true)
		expect(await inFrame(page, table.getByRole('columnheader', { name: 'Total' }))).toBe(true)
	}
	// Day 41 is in Month 2, which the window cuts at both ends: the group spans what is rendered.
	await scroller(page).evaluate((el) => (el.scrollLeft = 160 + 40 * 150))
	await expect(month).toHaveAttribute('aria-colspan', '30')
	await expect(month).toHaveAttribute('aria-colindex', '32')
	const span = Number(await month.getAttribute('colspan'))
	expect(span).toBeGreaterThan(2)
	expect(span).toBeLessThan(30)
})

test('a header group that the window cuts stands over its own columns, and over no others', async ({
	page,
}) => {
	const table = await open(page, '&months')
	/** The box of a month header, from the start of the table, at a scroll of the frame. */
	const box = async (month: string, left: number) => {
		await scroller(page).evaluate((el, to) => (el.scrollLeft = to), left)
		const header = table.getByRole('columnheader', { name: month })
		await expect(header).toBeVisible()
		await expect
			.poll(async () => {
				const { cols, rows } = await widths(table)
				return rows.every((width) => width === cols)
			})
			.toBe(true)
		const start = await table.evaluate((el) => el.getBoundingClientRect().x)
		const found = await header.boundingBox()
		return { x: Math.round((found?.x ?? 0) - start), width: Math.round(found?.width ?? 0) }
	}
	// Each day is 150 pixels wide after the station of 160. At the start, the
	// window cuts Month 1 at its end, and in the middle of Month 3 at both ends.
	expect(await box('Month 1', 0)).toEqual({ x: 160, width: 30 * 150 })
	expect(await box('Month 3', 160 + 75 * 150)).toEqual({ x: 160 + 60 * 150, width: 30 * 150 })
})

test('after the header rows of a group go, a scroll sideways still renders the columns in view', async ({
	page,
}) => {
	const table = await open(page, '&early')
	await expect(table.locator('thead tr')).toHaveCount(2)
	await page.getByRole('checkbox', { name: 'Early days' }).uncheck()
	await expect(table.locator('thead tr')).toHaveCount(1)
	await expect(table).toHaveAttribute('aria-colcount', '199')
	// Day 100 is column 98 now, and starts 160 + 96 × 150 pixels from the start.
	await scroller(page).evaluate((el) => (el.scrollLeft = 160 + 96 * 150))
	await expect.poll(() => columnsOf(table, 2)).toContain(98)
	await expect(cell(table, 2, 98)).toHaveText('10.00')
	expect(await inFrame(page, cell(table, 2, 98))).toBe(true)
})

test('group rows keep their label and the totals of the days in view', async ({ page }) => {
	const table = await open(page, '&group&pin')
	const north = table.getByRole('row', { name: /North/ }).first()
	await expect(north).toHaveAttribute('data-kind', 'group')
	await scroller(page).evaluate((el) => (el.scrollLeft = 160 + 100 + 120 * 150))
	await expect.poll(() => columnsOf(table, 2)).toContain(124)
	// The label is in the pinned column of the station, and it stays in view.
	const label = north.locator('[aria-colindex="1"]')
	await expect(label).toContainText('North')
	expect(await inFrame(page, label)).toBe(true)
	const { cols, rows } = await widths(table)
	expect(rows.every((width) => width === cols)).toBe(true)
	// The total of day 121 over the 500 stations of the North.
	await expect(north.locator('[aria-colindex="123"]')).not.toBeEmpty()
})

test('a column far from the start resizes, and the columns after it move with it', async ({
	page,
}) => {
	const table = await open(page)
	await scroller(page).evaluate((el) => (el.scrollLeft = 160 + 120 * 150))
	const header = table.locator('th[data-column="d122"]')
	await expect(header).toBeVisible()
	const before = await scroller(page).evaluate((el) => el.scrollWidth)
	await header.focus()
	await page.keyboard.press('Alt+Shift+ArrowRight')
	// One large step is 50 pixels, and the table is as wide as its columns.
	await expect.poll(async () => (await header.boundingBox())?.width ?? 0).toBeGreaterThan(195)
	expect(await scroller(page).evaluate((el) => el.scrollWidth)).toBe(before + 50)
	const next = table.locator('th[data-column="d123"]')
	const box = await header.boundingBox()
	expect(Math.round((await next.boundingBox())?.x ?? 0)).toBe(
		Math.round((box?.x ?? 0) + (box?.width ?? 0)),
	)
	const { cols, rows } = await widths(table)
	expect(rows.every((width) => width === cols)).toBe(true)
})

test('from right to left, the window follows the frame toward the left', async ({ page }) => {
	const table = await open(page, '&rtl')
	const station = cell(table, 1, 1)
	const frame = await scroller(page).boundingBox()
	const box = await station.boundingBox()
	// The first column stands at the right edge of the frame.
	expect(
		Math.abs((box?.x ?? 0) + (box?.width ?? 0) - ((frame?.x ?? 0) + (frame?.width ?? 0))),
	).toBeLessThan(2)
	await scroller(page).evaluate((el) => (el.scrollLeft = -(160 + 99 * 150)))
	await expect(cell(table, 2, 101)).toBeVisible()
	expect(await columnsOf(table, 2)).not.toContain(3)
	const after = await scroller(page).boundingBox()
	const day = await cell(table, 2, 101).boundingBox()
	// Day 100 starts at the right edge of the frame.
	expect(
		Math.abs((day?.x ?? 0) + (day?.width ?? 0) - ((after?.x ?? 0) + (after?.width ?? 0))),
	).toBeLessThan(2)
	// The arrow that goes to the end of the row is the left one.
	await cell(table, 2, 101).click()
	await page.keyboard.press('End')
	await expect(cell(table, 2, 202)).toBeFocused()
	expect(await inFrame(page, cell(table, 2, 202))).toBe(true)
})
