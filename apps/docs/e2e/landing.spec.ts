import { expect, test } from '@playwright/test'

test('the header table mark follows the theme and aligns with sink links at both widths', async ({
	page,
}, testInfo) => {
	for (const width of [390, 1440]) {
		await page.setViewportSize({ width, height: 900 })
		for (const scheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme: scheme })
			await page.goto('/?page=introduction')
			const mark = page.getByRole('link', { name: 'UI SDK Table home' }).locator('svg')
			await expect(mark).toHaveCSS(
				'fill',
				scheme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)',
			)
			await expect(mark).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
		}
		await page.goto('/?page=sink&only=edit-price')
		const site = page.getByRole('navigation', { name: 'Site', exact: true })
		await site.waitFor()
		await page.evaluate(() => document.fonts.ready)
		const centers = await site.getByRole('link').evaluateAll((links) =>
			links.map((link) => {
				const b = link.getBoundingClientRect()
				return b.top + b.height / 2
			}),
		)
		expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1)
		await testInfo.attach(`sink-header-${width}`, {
			body: await site.screenshot(),
			contentType: 'image/png',
		})
	}
})

test('the homepage names the project, sorts a real grid, and opens the docs', async ({ page }) => {
	await page.goto('/')
	await expect(page).toHaveTitle('UI SDK Table')
	await expect(page.getByRole('navigation', { name: 'Site' })).toHaveCount(1)
	await expect(page.getByText('Independent project.')).toBeInViewport()
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'A library of behaviors for agents to build and drive tables and data grids.',
	)
	const legend = page.getByRole('group', { name: 'Behaviors in a table' })
	const range = legend.getByRole('button', { name: /createTableRange/ })
	await range.press('Enter')
	await expect(range).toHaveAttribute('aria-pressed', 'true')
	const starters = page.getByRole('group', { name: 'Starter components', exact: true })
	await expect(starters.getByRole('article')).toHaveCount(15)
	await expect(
		page.getByRole('group', { name: 'Table compositions' }).getByRole('article'),
	).toHaveCount(6)
	await starters.getByRole('article').first().scrollIntoViewIfNeeded()
	const table = starters.getByRole('grid', { name: 'Orders by city, then by total' })
	const heading = table.getByRole('columnheader', { name: /Customer/ })
	await heading.getByRole('button').press('Enter')
	await expect(heading).toHaveAttribute('aria-sort', 'ascending')
	const row = table.locator('tbody tr').first()
	await row.getByRole('gridcell').first().click()
	await page.keyboard.press('ArrowRight')
	await expect(row.getByRole('gridcell').nth(1)).toBeFocused()
	await page.getByRole('link', { name: 'Read the Docs' }).click()
	await expect(page).toHaveURL(/\?page=introduction$/)
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Introduction')
})

for (const [name, adapter] of [
	['Vue', 'vue'],
	['Web Components', 'web'],
] as const) {
	test(`Copy Prompt on the homepage and Introduction agree for ${name}`, async ({
		page,
		context,
	}) => {
		await context.grantPermissions(['clipboard-write', 'clipboard-read'])
		await page.goto('/')
		const framework = page.getByRole('combobox', { name: 'Framework', exact: true })
		await expect(framework).toHaveText('Vue')
		if (name !== 'Vue') {
			await framework.click()
			await page.getByRole('option', { name, exact: true }).click()
		}
		await page.getByRole('button', { name: 'Copy Prompt' }).first().press('Enter')
		await expect(page.locator('.home-actions').first().getByRole('status')).toContainText(
			'Prompt copied',
		)
		const text = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
			'\r\n',
			'\n',
		)
		for (const pkg of ['vue', 'web', 'svelte', 'solid', 'react']) {
			expect(text.includes(`@ui-sdk/${pkg} and ui-sdk-table-${pkg}`)).toBe(pkg === adapter)
		}
		for (const phrase of [
			'@ui-sdk/core',
			'latest',
			'peerDependencies',
			'package manager',
			'Honor exact peer versions',
		])
			expect(text).toContain(phrase)
		for (const instruction of [
			'plain HTML',
			'ui-sdk.dev/web.js',
			'ui-sdk-table-web@latest/dist/table.js',
		])
			expect(text.includes(instruction)).toBe(adapter === 'web')
		expect(text).not.toMatch(/@[\d~^]/)
		await expect(page).toHaveURL(/\/$/)
		await page.getByRole('link', { name: 'Read the Docs' }).click()
		await expect(page.getByRole('combobox', { name: 'Setup framework' })).toHaveText(name)
		expect(await page.locator('.setup-panel pre code').innerText()).toBe(text)
	})
}

test('the build poster explains the behaviors and shows a usable result', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/')
	const poster = page.getByRole('region', { name: 'Build a table from behaviors' })
	await poster.getByRole('button', { name: 'Send', exact: true }).click()
	const frameworks = poster.getByRole('tablist', { name: 'Example framework' })
	await frameworks.getByRole('tab', { name: 'Vue', exact: true }).click()
	await expect(poster.getByRole('tabpanel', { name: 'Vue', exact: true })).toContainText(
		'People.vue',
	)
	const viewer = poster.locator('.framework-code')
	await expect(viewer).toHaveCSS('background-color', 'rgb(10, 10, 10)')
	const viewerHeight = await viewer.evaluate((element) => element.clientHeight)
	for (const tab of await frameworks.getByRole('tab').all()) {
		await tab.click()
		expect(await viewer.evaluate((element) => element.clientHeight)).toBe(viewerHeight)
		await expect(tab).toHaveCSS('background-color', 'rgb(255, 255, 255)')
		const panel = poster.getByRole('tabpanel')
		await expect(panel).toContainText('Tokyo')
		await expect(panel).toContainText('City')
		await expect(panel).toHaveCSS('overflow-y', 'visible')
		await expect(panel.locator('pre')).toHaveCSS('overflow-y', 'visible')
		await expect(panel.locator('pre')).toHaveCSS('tab-size', '2')
		await expect(panel.locator('pre')).toHaveCSS('animation-name', 'none')
	}
	await page.setViewportSize({ width: 390, height: 844 })
	const steps = poster.getByRole('group', { name: 'Build steps' })
	await steps.getByRole('button', { name: '1 Ask' }).click()
	await poster.getByRole('button', { name: 'Send', exact: true }).click()
	await expect(steps.getByRole('button', { name: '3 Component' })).toHaveAttribute(
		'aria-pressed',
		'true',
	)
	const grid = poster.getByRole('grid', { name: 'People in the build example' })
	await expect(grid.getByRole('columnheader')).toHaveText(['Name', 'Team', 'City'])
	const lin = grid
		.getByRole('row')
		.filter({ has: page.getByRole('gridcell', { name: 'Lin', exact: true }) })
	await expect(lin.getByRole('gridcell')).toHaveText(['Lin', 'Design', 'Tokyo'])
	await lin.getByRole('gridcell', { name: 'Lin' }).press('Space')
	await expect(lin).toHaveAttribute('aria-selected', 'true')
})

test('the gallery lays out live controls and resizes actual cells', async ({ page }) => {
	await page.goto('/')
	const card = (id: string) => page.locator(`[aria-labelledby="home-${id}"]`)
	const resize = card('columns-resize')
	await resize.scrollIntoViewIfNeeded()
	const handle = resize.getByRole('separator', { name: 'Resize Customer' })
	const cell = resize.getByRole('columnheader', { name: 'Customer' })
	const before = await cell.evaluate((el) => el.getBoundingClientRect().width)
	const box = await handle.boundingBox()
	if (!box) throw new Error('Missing visible resize handle')
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
	await page.mouse.down()
	await page.mouse.move(box.x + box.width / 2 + 32, box.y + box.height / 2, { steps: 6 })
	await page.mouse.up()
	await expect.poll(() => cell.evaluate((el) => el.getBoundingClientRect().width)).toBe(before + 32)
	await expect(resize.getByRole('gridcell').first()).toHaveCSS('width', `${before + 32}px`)
	await handle.press('ArrowLeft')
	await expect
		.poll(() => cell.evaluate((el) => el.getBoundingClientRect().width))
		.toBeLessThan(before + 32)
	const select = card('rows-select')
	await select.scrollIntoViewIfNeeded()
	const grid = select.getByRole('grid')
	const height = await grid.evaluate((el) => el.getBoundingClientRect().height)
	await select.getByRole('checkbox').first().click()
	expect(await grid.evaluate((el) => el.getBoundingClientRect().height)).toBe(height)
	const directory = card('filter-search')
	await directory.scrollIntoViewIfNeeded()
	const field = directory.getByRole('searchbox')
	const icon = directory.locator('[data-slot="input-group"] > svg')
	const iconBox = await icon.boundingBox()
	const inputBox = await field.boundingBox()
	if (!iconBox || !inputBox) throw new Error('Search input and icon must be visible')
	expect(iconBox.x).toBeGreaterThan(inputBox.x)
	expect(iconBox.y + iconBox.height / 2).toBeCloseTo(inputBox.y + inputBox.height / 2, 0)
	await field.fill('not a team')
	await expect(directory.getByRole('table')).toContainText('No matches')
	const pages = card('rows-pages')
	await pages.scrollIntoViewIfNeeded()
	await pages.getByRole('button', { name: '10', exact: true }).click()
	await expect(pages.getByRole('table').locator('tbody tr')).toHaveCount(5)
	await expect(pages.getByRole('table')).toContainText('o50')
	await pages.getByRole('radio', { name: '10 rows' }).click()
	await pages.getByRole('button', { name: '5', exact: true }).click()
	await expect(pages.getByRole('table').locator('tbody tr')).toHaveCount(10)
})

test('header and folder hit areas extend to the cell edge; the active sort mode is visible', async ({
	page,
}) => {
	await page.goto('/')
	const edge = async (cell: ReturnType<typeof page.locator>) => {
		const box = await cell.boundingBox()
		if (!box) throw new Error('Missing cell')
		await cell.click({ position: { x: box.width - 4, y: box.height / 2 } })
	}
	const sort = page.locator('[aria-labelledby="home-sort-two-columns"]')
	await sort.scrollIntoViewIfNeeded()
	const customer = sort.getByRole('columnheader', { name: 'Customer' })
	await edge(customer)
	await expect(customer).toHaveAttribute('aria-sort', 'ascending')
	const tree = page.locator('[aria-labelledby="home-rows-tree"]')
	await tree.scrollIntoViewIfNeeded()
	const folder = tree.getByRole('button', { name: 'Folder docs', exact: true })
	await edge(folder.locator('xpath=ancestor::td'))
	await expect(folder).toHaveAttribute('aria-expanded', 'true')
	await expect(tree.getByText('benchmarks.md', { exact: true })).toBeVisible()
	await folder.press('Enter')
	await expect(folder).toHaveAttribute('aria-expanded', 'false')
	const mode = page.locator('[aria-labelledby="home-sort-mode"]')
	await mode.scrollIntoViewIfNeeded()
	const one = mode.getByRole('radio', { name: 'One', exact: true })
	await one.click()
	await expect(one).toBeChecked()
	expect(await one.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(
		await mode
			.getByRole('radio', { name: 'With Shift' })
			.evaluate((el) => getComputedStyle(el).backgroundColor),
	)
})

test('the order book releases cell focus and server pagination stays put while loading', async ({
	page,
}) => {
	await page.goto('/')
	const book = page.locator('[aria-labelledby="home-group-totals"]')
	await book.scrollIntoViewIfNeeded()
	const total = book.locator('tr[data-kind="group"]').first().locator('td').last()
	await expect(book.locator('tr[data-kind="group"]').first()).toContainText(/\d+\/\d+ Open/)
	await total.click()
	await expect(total).toBeFocused()
	await total.press('Escape')
	await expect(total).not.toBeFocused()
	await expect(total).toHaveCSS('outline-style', 'none')
	await total.click()
	await book.locator('.scene-title').click()
	await expect(total).toHaveCSS('outline-style', 'none')
	const server = page.locator('[aria-labelledby="home-server-pages"]')
	await server.scrollIntoViewIfNeeded()
	const next = server.getByRole('button', { name: 'Next page' })
	await expect(server.getByRole('status')).toContainText('10,000 people')
	await next.scrollIntoViewIfNeeded()
	const initial = await next.boundingBox()
	await next.click()
	await expect(server.getByRole('status')).toContainText('Loading')
	expect(await next.boundingBox()).toEqual(initial)
	await expect(server.getByRole('status')).toContainText('10,000 people')
	expect(await next.boundingBox()).toEqual(initial)
})

test('numeric drafts fill the cell, reject invalid insertions and keep the saved value on Escape', async ({
	page,
}) => {
	await page.goto('/price-check.html')
	const frame = page.locator('.home-island').last()
	const cell = frame.locator('td[data-column="price"]').first()
	const before = await cell.innerText()
	await cell.dblclick()
	const field = cell.locator('input')
	await field.press('ControlOrMeta+a')
	await page.keyboard.type('2a.3.4')
	await expect(field).toHaveValue('2.34')
	await expect(field).toHaveCSS('outline-style', 'none')
	const size = await cell.boundingBox()
	const inner = await field.boundingBox()
	expect(Math.abs((size?.width ?? 0) - (inner?.width ?? 0))).toBeLessThanOrEqual(2)
	await field.press('Escape')
	await expect(cell).toHaveText(before)
	const stock = frame.locator('td[data-column="stock"]').first()
	await stock.dblclick()
	await stock.locator('input').press('ControlOrMeta+a')
	await page.keyboard.type('4.5x')
	await expect(stock.locator('input')).toHaveValue('45')
	await page.keyboard.press('Enter')
	await expect(stock).toHaveText('45')
})

test('the homepage and documentation share the selected theme', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/')
	await page.getByRole('button', { name: 'Dark', exact: true }).click()
	await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
	await page.getByRole('link', { name: 'Read the Docs' }).click()
	await expect(page.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute(
		'aria-pressed',
		'true',
	)
	await page.getByRole('button', { name: 'System', exact: true }).click()
	await page.goto('/')
	await expect(page.getByRole('button', { name: 'System', exact: true })).toHaveAttribute(
		'aria-pressed',
		'true',
	)
})

test('a phone shows the independence notice and lets the reader copy manually', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 })
	await page.addInitScript(() =>
		Object.defineProperty(navigator, 'clipboard', { value: undefined }),
	)
	await page.goto('/')
	await expect(page.getByText(/not affiliated with Vercel/)).toBeInViewport({ ratio: 1 })
	const button = page.getByRole('button', { name: 'Copy Prompt' }).first()
	await expect(button).toBeInViewport()
	await button.click()
	const field = page.getByRole('textbox', { name: 'Setup prompt' })
	await expect(field).toBeFocused()
	const installPrompt = await field.inputValue()
	expect(installPrompt).toContain('Set up UI SDK and the independent UI SDK Table')
	await expect(page.locator('.home-actions').first().getByRole('status')).toContainText(
		'Clipboard unavailable',
	)
	expect(
		await field.evaluate((el: HTMLTextAreaElement) =>
			el.value.slice(el.selectionStart, el.selectionEnd),
		),
	).toBe(installPrompt)
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
	const strip = page.getByRole('group', { name: 'Browse starter components' })
	await strip.getByRole('button', { name: 'Global Search' }).press('Enter')
	await expect(strip.getByRole('button', { name: 'Global Search' })).toHaveAttribute(
		'aria-current',
		'true',
	)
	await strip.getByRole('button', { name: 'Play' }).click()
	await strip.getByRole('button', { name: 'Pause' }).click()
	await expect(strip.getByRole('button', { name: 'Play' })).toBeVisible()
	const builds = page.getByRole('group', { name: 'Browse compositions' })
	await builds.getByRole('button', { name: 'Spreadsheet' }).click()
	await expect(builds.getByRole('button', { name: 'Spreadsheet' })).toHaveAttribute(
		'aria-current',
		'true',
	)
	await page.getByRole('link', { name: 'Try Spreadsheet in the sink' }).click()
	await expect(page).toHaveURL(/\?page=sink#formula-sheet$/)
})
