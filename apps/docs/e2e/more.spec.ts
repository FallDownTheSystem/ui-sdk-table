import { expect, test, type Page } from '@playwright/test'

/** The count that an output of the page shows, such as "3 requests". */
const count = async (page: Page, id: string) =>
	Number((await page.getByTestId(id).innerText()).match(/\d+/)?.[0] ?? Number.NaN)

/** Opens the page and waits until the table stopped asking: no request for a while. */
async function open(page: Page, query = '') {
	await page.setViewportSize({ width: 1280, height: 900 })
	await page.goto(`/?page=more${query}`)
	await quiet(page)
	return page.getByRole('grid', { name: 'People' })
}

/** Waits until no request starts for half a second and the last one has its answer. */
async function quiet(page: Page) {
	let seen = -1
	await expect
		.poll(
			async () => {
				const now = await count(page, 'requests')
				const settled = now === seen && (await page.getByTestId('status').innerText()) !== 'Loading'
				seen = now
				return settled
			},
			{ intervals: [500] },
		)
		.toBe(true)
}

const scroller = (page: Page) => page.getByTestId('scroller')
const toEnd = (page: Page) =>
	scroller(page).evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))

test('the table asks for the first rows itself, once', async ({ page }) => {
	const table = await open(page)
	expect(await count(page, 'requests')).toBe(1)
	expect(await count(page, 'loaded')).toBe(50)
	await expect(table).toHaveAttribute('aria-rowcount', '-1')
})

test('a scroll to the end asks once for each end, and the rows stay in their place', async ({
	page,
}) => {
	const table = await open(page)
	await toEnd(page)
	// More scrolls while the rows load ask nothing more.
	await scroller(page).evaluate((el) => el.scrollBy({ top: -40, behavior: 'instant' }))
	await toEnd(page)
	const lastRow = table.locator('tbody tr[aria-rowindex="51"]')
	const text = await lastRow.innerText()
	const y = (await lastRow.boundingBox())?.y
	await quiet(page)
	expect(await count(page, 'requests')).toBe(2)
	expect(await count(page, 'loaded')).toBe(100)
	expect(await lastRow.innerText()).toBe(text)
	expect((await lastRow.boundingBox())?.y).toBe(y)
	await toEnd(page)
	await quiet(page)
	expect(await count(page, 'requests')).toBe(3)
	expect(await count(page, 'loaded')).toBe(150)
})

test('a short first answer is followed by more asks until the frame is full, one for each', async ({
	page,
}) => {
	await open(page, '&batch=5')
	const requests = await count(page, 'requests')
	expect(await count(page, 'loaded')).toBe(requests * 5)
	// The frame is 630 pixels high and asks one frame ahead: about 35 rows of 36 pixels.
	expect(requests).toBeGreaterThan(5)
	const box = await scroller(page).evaluate((el) => [el.scrollHeight, el.clientHeight])
	expect(box[0]).toBeGreaterThan((box[1] ?? 0) * 1.5)
})

test('a frame that grows without a scroll asks when the end comes near', async ({ page }) => {
	await open(page)
	expect(await count(page, 'requests')).toBe(1)
	// 50 rows of 36 pixels: the end is more than one frame below a frame of 630 pixels.
	await scroller(page).evaluate((el) => (el.style.maxBlockSize = el.style.blockSize = '1500px'))
	await quiet(page)
	expect(await count(page, 'requests')).toBe(2)
	expect(await count(page, 'loaded')).toBe(100)
})

test('Control with End and ArrowDown reach the new rows, and focus stays on its row', async ({
	page,
}) => {
	const table = await open(page)
	await table.locator('tbody tr[aria-rowindex="2"] td').first().click()
	await page.keyboard.press('ControlOrMeta+End')
	const last = table.locator('tbody tr[aria-rowindex="51"] td').last()
	await expect(last).toBeFocused()
	await quiet(page)
	expect(await count(page, 'loaded')).toBe(100)
	await expect(last).toBeFocused()
	await page.keyboard.press('ArrowDown')
	await expect(table.locator('tbody tr[aria-rowindex="52"] td').last()).toBeFocused()
})

test('a sort starts the list at its top, with one request, and focus stays on the header', async ({
	page,
}) => {
	const table = await open(page)
	await toEnd(page)
	await quiet(page)
	await toEnd(page)
	await quiet(page)
	expect(await count(page, 'requests')).toBe(3)
	const name = table.getByRole('columnheader', { name: 'Name' })
	await name.locator('button').focus()
	await page.keyboard.press('Enter')
	await expect(name).toHaveAttribute('aria-sort', 'ascending')
	expect(await scroller(page).evaluate((el) => el.scrollTop)).toBe(0)
	await quiet(page)
	expect(await count(page, 'requests')).toBe(4)
	expect(await count(page, 'loaded')).toBe(50)
	await expect(name.locator('button')).toBeFocused()
})

test('rows for the old sort that come late are not added to the new list', async ({ page }) => {
	const table = await open(page, '&delay=600')
	await toEnd(page)
	await expect(page.getByTestId('status')).toHaveText('Loading')
	await table.getByRole('columnheader', { name: 'Name' }).locator('button').click()
	await quiet(page)
	expect(await count(page, 'requests')).toBe(3)
	expect(await count(page, 'loaded')).toBe(50)
	const names = await table.locator('tbody td[data-column="name"]').allInnerTexts()
	expect(names.slice(0, 5)).toEqual(names.slice(0, 5).sort((a, b) => a.localeCompare(b, 'fi')))
})

test('the count of rows is known once the server has no more', async ({ page }) => {
	const table = await open(page)
	await page.getByRole('searchbox', { name: 'Search' }).fill('Ada Adams Billing Finland')
	await quiet(page)
	const loaded = await count(page, 'loaded')
	expect(loaded).toBeGreaterThan(0)
	expect(loaded).toBeLessThan(50)
	await expect(page.getByTestId('status')).toHaveText('All')
	await expect(table).toHaveAttribute('aria-rowcount', String(loaded + 1))
})

for (const query of ['&plain', '&frame=page']) {
	test(`with ${query.slice(1)}, a scroll to the end asks once`, async ({ page }) => {
		await open(page, query)
		const first = await count(page, 'requests')
		if (query === '&frame=page') {
			await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
		} else await toEnd(page)
		await quiet(page)
		expect(await count(page, 'requests')).toBe(first + 1)
		expect(await count(page, 'loaded')).toBe((first + 1) * 50)
	})
}
