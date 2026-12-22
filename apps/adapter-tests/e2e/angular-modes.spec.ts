import { expect, test, type Page } from '@playwright/test'

/** Opens the page of a mode, and gives the list that its errors go to: Angular reports an error on the console. */
async function open(page: Page, mode: string) {
	const errors: string[] = []
	page.on('pageerror', (error) => errors.push(error.message))
	page.on('console', (message) => {
		if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text())
	})
	await page.goto(`/?angular=${mode}`)
	await expect(page.getByRole('grid', { name: 'People' })).toBeVisible()
	expect(await page.evaluate(() => window.angularTest.zone)).toBe(mode !== 'zoneless')
	return errors
}

/** The app renders no more once nothing happens. */
async function expectRest(page: Page) {
	const counts = await page.evaluate(async () => {
		const { renders, stable } = window.angularTest
		const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
		await stable()
		await wait(150)
		const before = renders()
		await wait(300)
		return [before, renders()]
	})
	expect(counts[1]).toBe(counts[0])
}

for (const mode of ['zoneless', 'zone-signals', 'zone-fields']) {
	test(`${mode}: a sort, a selection with a refusal and new rows of the owner`, async ({
		page,
	}) => {
		const errors = await open(page, mode)
		const grid = page.getByRole('grid', { name: 'People' })
		const names = grid.locator('tbody td[data-column="name"]')
		await grid.getByRole('button', { name: 'Name' }).click()
		await expect(names).toHaveText(['Ada', 'Lin', 'Tomas'])
		await expect(page.getByLabel('Sorted', { exact: true })).toHaveText('name')

		await grid.getByRole('gridcell', { name: 'Ada' }).click()
		await page.keyboard.press('Space')
		await expect(page.getByLabel('Selected', { exact: true })).toHaveText('ada')
		await page.keyboard.press('ArrowDown')
		await page.keyboard.press('Space')
		await expect(grid.locator('tr[aria-selected="true"]')).toHaveCount(1)
		await expect(page.getByLabel('Selected', { exact: true })).toHaveText('ada')

		await page.getByRole('button', { name: 'Add Maya' }).click()
		await expect(names).toHaveText(['Ada', 'Lin', 'Maya', 'Tomas'])
		await expectRest(page)
		expect(errors).toEqual([])
	})

	for (const name of mode === 'zone-fields' ? ['People'] : ['People', 'Parts']) {
		test(`${mode}: keys typed without a pause all reach the editor of ${name}`, async ({
			page,
		}) => {
			const errors = await open(page, mode)
			const score = page
				.getByRole('grid', { name })
				.locator('tbody tr')
				.first()
				.locator('[data-column="score"]')
			await score.click()
			await page.keyboard.type('1234')
			await page.keyboard.press('Enter')
			await expect(score).toHaveText(name === 'People' ? '1,234' : '1234')
			await expect(page.locator('[data-slot="table-editor"]')).toHaveCount(0)
			await expectRest(page)
			expect(errors).toEqual([])
		})
	}

	test(`${mode}: every change of the table renders without an error, and comes to rest`, async ({
		page,
	}) => {
		const errors = await open(page, mode)
		const steps = await page.evaluate(async () => {
			const { renders, tables } = window.angularTest
			const frames = async () => {
				for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
			}
			const result: [string, number][] = []
			for (const [index, table] of tables.entries()) {
				const at = { rowId: 'ada', columnId: 'score' }
				const actions: [string, () => unknown][] = [
					['sort', () => table.sortBy('score', 'desc')],
					['search', () => table.setSearch('a')],
					['clear filters', () => table.clearFilters()],
					['column filter', () => table.setColumnFilter('score', { min: 3 })],
					['clear filters', () => table.clearFilters()],
					['page', () => table.setPageSize(2)],
					['next page', () => table.nextPage()],
					['every row', () => table.setPageSize(100)],
					['hide', () => table.toggleColumnVisibility('team')],
					['show', () => table.toggleColumnVisibility('team')],
					['move', () => table.moveColumn('team', 0)],
					['width', () => table.setColumnWidth('team', 180)],
					['reset widths', () => table.resetColumnWidths()],
					['pin a column', () => table.pinColumn('name', 'start')],
					['pin a row', () => table.pinRow('ada', 'top')],
					['free the row', () => table.pinRow('ada', null)],
					['edit', () => table.editCell('ada', 'score', 7 + index)],
					['group', () => table.setGroupBy(['team'])],
					['expand', () => table.expandAll()],
					['ungroup', () => table.setGroupBy([])],
				]
				if (index === 0)
					actions.push(
						['range', () => table.selectCells(at, { rowId: 'tomas', columnId: 'score' })],
						['format', () => table.formatCells({ bold: true })],
						['undo', () => table.undo()],
						['redo', () => table.redo()],
					)
				for (const [name, act] of actions) {
					const before = renders()
					await act()
					await frames()
					result.push([name, renders() - before])
				}
			}
			return result
		})
		for (const [name, renders] of steps) {
			expect(renders, name).toBeGreaterThan(0)
			expect(renders, name).toBeLessThanOrEqual(4)
		}
		await expectRest(page)
		expect(errors).toEqual([])
	})
}
