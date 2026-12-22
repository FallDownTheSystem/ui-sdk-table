import { expect, test, type Locator, type Page } from '@playwright/test'
import { addressOf } from '../src/address'
import { contrastOf, installContrast } from './contrast'

test.beforeEach(async ({ page }) => {
	await installContrast(page)
})

const example = (page: Page, name: string) => page.locator(`[data-example="${name}"]`)

test('the introduction link opens the docs and marks the page current', async ({ page }) => {
	await page.goto('/docs')
	await expect(page.getByRole('heading', { level: 1, name: 'Introduction' })).toBeVisible()
	await expect(
		page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Introduction' }),
	).toHaveAttribute('aria-current', 'page')
	await expect(
		page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'Docs' }),
	).toHaveAttribute('aria-current', 'page')
})

test('the page in view has aria-current in the sidebar, and only it', async ({ page }) => {
	await page.goto('/docs/installation')
	const sidebar = page.getByRole('navigation', { name: 'Docs' })
	await expect(sidebar.locator('[aria-current]')).toHaveCount(1)
	await expect(sidebar.getByRole('link', { name: 'Installation' })).toHaveAttribute(
		'aria-current',
		'page',
	)
	await expect(sidebar.getByRole('list', { name: 'Test pages' })).toHaveCount(0)
	await expect(sidebar.locator('a[href="/test/groups"]')).toHaveCount(0)
	await expect(sidebar.getByRole('link', { name: 'Proofs' })).toHaveCount(0)
})

test('an old address ?page=<id> opens its page at the path of the page, with the rest of the address', async ({
	page,
}) => {
	for (const [from, to] of [
		['/?page=styling', '/docs/guides/styling'],
		['/?page=introduction#quick-start', '/docs#quick-start'],
		['/?page=fill', '/docs/behaviors/fill-handle'],
		['/?page=rows', '/docs/behaviors#rows'],
		['/?page=sink&only=edit', '/sink?only=edit'],
		['/?page=window&frame=page&bars', '/test/window?frame=page&bars'],
		['/?%70age=rows&q=a%20b', '/docs/behaviors?q=a%20b#rows'],
		// A query that names no page is the query of the page at the path.
		['/?page=nothing', '/?page=nothing'],
		['/docs/guides/styling?page=2', '/docs/guides/styling?page=2'],
		['/docs/guides/', '/docs/guides'],
		['/docs/guides/styling/index.html', '/docs/guides/styling'],
		['/docs/styling?x=1#right-to-left', '/docs/guides/styling?x=1#right-to-left'],
		['/docs/frameworks', '/docs/frameworks/vue'],
	] as const) {
		await page.goto(from)
		await expect(page, from).toHaveURL(new URL(to, page.url()).href)
	}
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vue')
	await page.goto('/?page=sink&only=edit')
	await expect(page).toHaveTitle('Sink · ui-sdk-table')
	await page.goto('/?page=styling')
	await expect(page).toHaveTitle('Styling · ui-sdk-table')
	await expect(page.locator('link[rel=alternate]')).toHaveAttribute(
		'href',
		'/docs/guides/styling.md',
	)
	// The old address leaves no step in the history of the tab.
	await page.goto('/docs/installation')
	await page.goto('/?page=sheet')
	await expect(page).toHaveURL(/\/test\/sheet$/)
	await page.goBack()
	await expect(page).toHaveURL(/\/docs\/installation$/)
})

test('an address that the site does not have answers 404 with the page of the build', async ({
	page,
	request,
}) => {
	for (const path of ['/nothing', '/docs/nothing', '/docs/guides/styling/nothing']) {
		const response = await request.get(path, { headers: { accept: 'text/html' } })
		expect(response.status(), path).toBe(404)
		expect(await response.text(), path).toContain('<title>Page not found · ui-sdk-table</title>')
	}
	await page.goto('/docs/guides/nothing')
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
	await page.getByRole('link', { name: 'Read the docs' }).click()
	await expect(page).toHaveURL(/\/docs$/)
})

test('the folder of the frameworks and of the reference opens the page of the chosen framework', async ({
	page,
}) => {
	await page.addInitScript(() => localStorage.setItem('ui-sdk-table:setup-framework', 'svelte'))
	await page.goto('/docs/reference')
	await expect(page).toHaveURL(/\/docs\/reference\/svelte$/)
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Svelte API reference')
	await page.goto('/docs/frameworks/')
	await expect(page).toHaveURL(/\/docs\/frameworks\/svelte$/)
})

test('each section has its own sidebar, and the header marks the section of the page', async ({
	page,
}) => {
	const header = page.getByRole('navigation', { name: 'Sections' })
	for (const [address, section, first, outside] of [
		['/docs/guides/styling', 'Docs', 'Introduction', 'TableRoot'],
		['/docs/components/root', 'Components', 'Table components', 'Styling'],
		['/docs/behaviors/fill-handle', 'Behaviors', 'All behaviors', 'Styling'],
		['/docs/reference/columns', 'Reference', 'React API reference', 'Styling'],
	] as const) {
		await page.goto(address)
		const sidebar = page.getByRole('navigation', { name: section, exact: true })
		await expect(sidebar.getByRole('link').first()).toHaveText(first)
		await expect(sidebar.getByRole('link', { name: outside, exact: true })).toHaveCount(0)
		await expect(header.locator('[aria-current="page"]')).toHaveText(section)
		await expect(header.locator('[aria-current="page"]')).toHaveCount(1)
	}
	// Previous and Next stay in the section: the first component has no page before it.
	await page.goto('/docs/components')
	await expect(page.locator('.pager [rel=prev]')).toHaveCount(0)
	await expect(page.locator('.pager [rel=next]')).toHaveAttribute('href', '/docs/components/root')
	await page.goto('/docs/reference/columns')
	await page
		.getByRole('navigation', { name: 'Sections' })
		.getByRole('link', { name: 'Components' })
		.click()
	await expect(page).toHaveURL(/\/docs\/components$/)
})

test('the keys move through the sections of the header and its framework choice', async ({
	page,
}) => {
	await page.goto('/docs/guides')
	const site = page.getByRole('navigation', { name: 'Site', exact: true })
	const header = page.getByRole('navigation', { name: 'Sections' })
	const brand = site.getByRole('link', { name: 'UI SDK Table home' })
	const docs = header.getByRole('link', { name: 'Docs', exact: true })
	const framework = site.getByRole('combobox', { name: 'Framework' })
	const components = header.getByRole('link', { name: 'Components', exact: true })
	const sink = header.getByRole('link', { name: 'Sink', exact: true })
	// The framework is no section: it stands beside the menu, between the brand and the sections.
	await expect(header.getByRole('combobox')).toHaveCount(0)
	await brand.focus()
	await page.keyboard.press('Tab')
	await expect(framework).toBeFocused()
	await page.keyboard.press('ArrowDown')
	await expect(page.getByRole('option', { name: 'React', exact: true })).toBeVisible()
	await page.keyboard.press('Home')
	await page.keyboard.press('Enter')
	await expect(framework).toHaveText('React')
	await expect(framework).toBeFocused()
	await page.keyboard.press('Tab')
	await expect(docs).toBeFocused()
	// The arrow keys move between the sections, as in a Navigation Menu of UI SDK, and reach each one.
	await page.keyboard.press('ArrowRight')
	await expect(components).toBeFocused()
	await page.keyboard.press('ArrowLeft')
	await expect(docs).toBeFocused()
	await page.keyboard.press('End')
	await expect(sink).toBeFocused()
	await page.keyboard.press('Home')
	await expect(docs).toBeFocused()
	await page.keyboard.press('Shift+Tab')
	await expect(framework).toBeFocused()
	await page.keyboard.press('Tab')
	await page.keyboard.press('ArrowRight')
	await page.keyboard.press('Enter')
	await expect(page).toHaveURL(/\/docs\/components$/)
})

test('the setup prompt remembers the framework and the manual command matches the package manager', async ({
	page,
}) => {
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
	await page.goto('/docs')
	const setup = page.locator('.setup-panel')
	const choose = async (label: string, option: string) => {
		await setup.getByRole('combobox', { name: label }).click()
		await page.getByRole('option', { name: option, exact: true }).click()
	}
	const header = page.getByRole('combobox', { name: 'Framework', exact: true })
	const selection = setup.getByRole('combobox', { name: 'Setup framework' })
	await expect(selection).toHaveText('Vue')
	await selection.click()
	await expect(page.getByRole('option', { name: 'Vue', exact: true })).toBeVisible()
	await expect(page.getByRole('option', { name: /detect/i })).toHaveCount(0)
	await page.keyboard.press('Escape')
	await header.click()
	await expect(page.getByRole('option', { name: /detect/i })).toHaveCount(0)
	await page.getByRole('option', { name: 'Svelte', exact: true }).click()
	await expect(selection).toHaveText('Svelte')
	await expect(setup.locator('pre')).toContainText('Use Svelte')
	await setup.getByRole('button', { name: 'Copy Prompt' }).click()
	expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')).toBe(
		await setup.locator('pre').innerText(),
	)
	await page.goto('/docs/installation')
	await expect(setup.locator('pre')).toHaveText('npm install @ui-sdk-table/svelte')
	await choose('Package manager', 'pnpm')
	for (const [name, pkg] of [
		['React', 'react'],
		['Vue', 'vue'],
		['Solid', 'solid'],
		['Angular', 'angular'],
		['Svelte', 'svelte'],
		['Web Components', 'web'],
	] as const) {
		await choose('Setup framework', name)
		await expect(header).toHaveText(name)
		await expect(setup.locator('pre')).toHaveText(`pnpm add @ui-sdk-table/${pkg}`)
	}
})

test('fill previews paint the target and its edge before pointer release in both galleries', async ({
	page,
}) => {
	for (const [url, selector] of [
		['/docs/behaviors/fill-handle', '[data-example="fill-handle/fill"]'],
		['/', '[aria-labelledby="home-sheet-fill"]'],
	] as const) {
		await page.goto(url)
		const frame = page.locator(selector)
		await frame.scrollIntoViewIfNeeded()
		const table = frame.locator('table')
		await table.scrollIntoViewIfNeeded()
		// The demos beside this one mount as they come near, and their row grows: measure after that.
		let seen = ''
		await expect
			.poll(
				async () => {
					const box = JSON.stringify(await table.boundingBox())
					const still = box === seen
					seen = box
					return still
				},
				{ intervals: [300] },
			)
			.toBe(true)
		const cells = table.locator('tbody tr[data-kind="row"]')
		const first = cells.first().locator('td[data-column]:not([data-row-header])').first()
		await first.click()
		const column = await first.getAttribute('data-column')
		const target = cells.nth(2).locator(`td[data-column="${column}"]`)
		const before = await target.evaluate((el) => getComputedStyle(el).backgroundColor)
		const handle = await table.locator('[data-slot="table-fill-handle"]').boundingBox(),
			end = await target.boundingBox()
		if (!handle || !end) throw new Error('Missing fill handle or destination')
		await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2)
		await page.mouse.down()
		await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 6 })
		await expect(target).toHaveAttribute('data-fill-target', '')
		await expect(target).not.toHaveCSS('background-color', before)
		await expect(target).not.toHaveCSS('box-shadow', 'none')
		await page.mouse.up()
		await expect(target).not.toHaveAttribute('data-fill-target')
	}
})

test('each framework link opens its own guide and marks that page current', async ({ page }) => {
	await page.goto('/docs')
	const group = page.getByRole('list', { name: 'Frameworks', exact: true })
	for (const id of ['react', 'vue', 'svelte', 'solid', 'angular', 'web-components']) {
		const link = group.locator(`a[href="/${addressOf(id)}"]`)
		const title = await link.innerText()
		await link.click()
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
		await expect(link).toHaveAttribute('aria-current', 'page')
		await expect(page.getByRole('article')).toContainText(
			`@ui-sdk-table/${id === 'web-components' ? 'web' : id}`,
		)
	}
})

test('the sidebar and "On this page" show no scrollbar while the window has room for them', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 })
	await page.goto('/docs/installation')
	for (const name of ['.sidebar', '.toc']) {
		const sizes = await page.locator(name).evaluate((el) => ({
			sideways: el.scrollWidth - el.clientWidth,
			down: el.scrollHeight - el.clientHeight,
		}))
		// The list of pages is taller than a window of 900 px: the sidebar scrolls down, and never sideways.
		expect(sizes, name).toEqual({ sideways: 0, down: name === '.sidebar' ? sizes.down : 0 })
	}
	// The fill of the link of the page in view is whole: the sidebar cuts nothing of it.
	const cut = await page.locator('.sidebar a[aria-current]').evaluate((link) => {
		const inside = link.getBoundingClientRect()
		const frame = link.closest('.sidebar')?.getBoundingClientRect()
		return !frame || inside.left < frame.left || inside.right > frame.right
	})
	expect(cut).toBe(false)
})

test('Tab goes through the bar, the sidebar and the page in the order of the screen', async ({
	page,
}) => {
	await page.goto('/docs/installation')
	await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible()
	const stops: { area: string; x: number; y: number }[] = []
	// Bound the walk by the current document, not a fixed number of sidebar links.
	const limit = await page.locator('a[href], button, input, [tabindex], select, textarea').count()
	for (let step = 0; step <= limit; step++) {
		await page.keyboard.press('Tab')
		const stop = await page.evaluate(() => {
			const active = document.activeElement
			if (!active || active === document.body) return null
			const area = active.closest('.pages')
				? 'bar'
				: active.closest('.sidebar')
					? 'sidebar'
					: active.closest('.doc')
						? 'page'
						: active.closest('.toc')
							? 'toc'
							: active.closest('footer')
								? 'footer'
								: 'other'
			// The sidebar scrolls inside itself, so a place in it counts from the top of its content.
			const { x, y } = active.getBoundingClientRect()
			let scrolled = 0
			for (let parent = active.parentElement; parent; parent = parent.parentElement)
				scrolled += parent.scrollTop
			return { area, x: x + scrollX, y: y + scrolled }
		})
		if (!stop) break
		stops.push(stop)
	}
	const areas = stops.map((stop) => stop.area).filter((area, index, all) => area !== all[index - 1])
	expect(areas).toEqual(['bar', 'sidebar', 'page', 'toc', 'footer'])
	// Within the bar the stops go from the start edge to the end edge, and in the sidebar from the top down.
	const bar = stops.filter((stop) => stop.area === 'bar').map((stop) => stop.x)
	expect(bar).toEqual(bar.toSorted((a, b) => a - b))
	const sidebar = stops.filter((stop) => stop.area === 'sidebar').map((stop) => stop.y)
	expect(sidebar).toEqual(sidebar.toSorted((a, b) => a - b))
})

test('an example runs in Preview and shows its code in Code', async ({ page }) => {
	await page.goto('/docs/first-table')
	const styled = example(page, 'first-table/styled')
	const table = styled.getByRole('grid', { name: 'People by score' })
	await expect(table.locator('tbody tr').first()).toContainText('Kofi Mensah')

	// The table works: a press on the header turns the order.
	await table.getByRole('button', { name: 'Score' }).click()
	await expect(table.getByRole('columnheader', { name: 'Score' })).toHaveAttribute(
		'aria-sort',
		'ascending',
	)
	await expect(table.locator('tbody tr').first()).toContainText('Wren Takahashi')

	await styled.getByRole('tab', { name: 'Code' }).click()
	const code = styled.getByRole('tabpanel')
	await expect(code).toContainText("import { Table, type ColumnDef } from '@ui-sdk-table/vue'")
	await expect(code).toContainText('aria-label="People by score"')

	// The preview kept its state while the code was in view.
	await styled.getByRole('tab', { name: 'Preview' }).click()
	await expect(table.locator('tbody tr').first()).toContainText('Wren Takahashi')
})

test('Open as Markdown answers with the Markdown of the page', async ({ page, request }) => {
	await page.goto('/docs/first-table')
	const link = page.getByRole('link', { name: 'Open as Markdown' })
	const href = await link.getAttribute('href')
	expect(href).toBe('/docs/first-table.md')
	const response = await request.get(new URL(href ?? '', page.url()).href)
	expect(response.ok()).toBe(true)
	const text = await response.text()
	expect(text).toMatch(/^# First table\n/)
	expect(text).toContain('```vue title="styled.vue"')

	const llms = await request.get(new URL('/docs/llms.txt', page.url()).href)
	expect(await llms.text()).toContain('## Every page')

	// A page in a folder has its Markdown beside it, and its links go to the Markdown beside other pages.
	await page.goto('/docs/components/root')
	await expect(link).toHaveAttribute('href', '/docs/components/root.md')
	const beside = await request.get(new URL('/docs/components/root.md', page.url()).href)
	expect(beside.ok()).toBe(true)
	expect(await beside.text()).toMatch(/^# TableRoot\n[\s\S]*\]\(\.\.\/frameworks\/vue\.md\)/)
})

test('Excel formulas: choosing React updates Names and the Markdown download', async ({
	page,
	request,
}) => {
	await page.goto('/docs/data-sheet/excel-formulas#names')
	await page.getByRole('combobox', { name: 'Framework', exact: true }).click()
	await page.getByRole('option', { name: 'React', exact: true }).click()
	const article = page.locator('article')
	await expect(article.getByRole('link', { name: 'React API reference' })).toHaveAttribute(
		'href',
		'../reference/react',
	)
	await expect(article.getByRole('link', { name: 'Vue API reference' })).toHaveCount(0)
	const markdown = page.getByRole('link', { name: 'Open as Markdown' })
	await expect(markdown).toHaveAttribute('href', '/docs/data-sheet/excel-formulas.react.md')
	const response = await request.get(
		new URL((await markdown.getAttribute('href')) ?? '', page.url()).href,
	)
	expect(response.ok()).toBe(true)
	const text = await response.text()
	expect(text).toContain('[React API reference](../reference/react.md)')
	expect(text).toContain('```tsx title="file.tsx"')
	expect(text).not.toContain('@ui-sdk-table/vue')
})

test('a link between pages and a link to a heading open the page and the heading', async ({
	page,
}) => {
	await page.goto('/docs/first-table')
	await page.locator('.prose').getByRole('link', { name: 'Installation' }).first().click()
	await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible()
	const heading = page.getByRole('main').getByRole('heading', { level: 2 }).first()
	const section = page.getByRole('navigation', { name: 'On this page' }).getByRole('link', {
		name: await heading.innerText(),
		exact: true,
	})
	await section.click()
	await expect(section).toHaveAttribute('aria-current', 'location')
	expect(new URL(page.url()).hash).toBe(`#${await heading.getAttribute('id')}`)
	await expect(heading).toBeInViewport()
})

test('the first Tab can bypass every navigation link and focus the article area', async ({
	page,
}) => {
	await page.goto('/docs/first-table')
	const skip = page.getByRole('link', { name: 'Skip to content' })
	await skip.waitFor({ state: 'attached' })
	await page.keyboard.press('Tab')
	await expect(skip).toBeFocused()
	await skip.press('Enter')
	await expect(page.getByRole('main')).toBeFocused()
	await expect(page).toHaveTitle('First table · ui-sdk-table')
})

test('the phone menu returns focus on Escape and opens a real guide on Enter', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 })
	await page.goto('/docs/installation')
	const menu = page.getByRole('button', { name: 'Menu', exact: true })
	await menu.press('Enter')
	const dialog = page.getByRole('dialog', { name: 'Documentation' })
	await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
	await page.keyboard.press('Escape')
	await expect(dialog).toBeHidden()
	await expect(menu).toBeFocused()
	await menu.press('Space')
	await dialog.getByRole('link', { name: 'First table' }).press('Enter')
	await expect(page).toHaveURL(/\/docs\/first-table$/)
	await expect(dialog).toBeHidden()
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('First table')
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('the sections of the phone menu are a vertical Navigation Menu that marks the current section', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 640 })
	await page.goto('/docs/behaviors/fill-handle')
	const menu = page.getByRole('button', { name: 'Menu', exact: true })
	await menu.click()
	const dialog = page.getByRole('dialog', { name: 'Documentation' })
	const sections = dialog.getByRole('navigation', { name: 'Sections' })
	await expect(sections).toHaveAttribute('data-orientation', 'vertical')
	const link = (name: string) => sections.getByRole('link', { name, exact: true })
	await expect(sections.locator('[data-current]')).toHaveText('Behaviors')
	await expect(link('Behaviors')).toHaveAttribute('aria-current', 'page')
	await link('Docs').focus()
	await page.keyboard.press('ArrowDown')
	await expect(link('Components')).toBeFocused()
	await page.keyboard.press('ArrowUp')
	await expect(link('Docs')).toBeFocused()
	await page.keyboard.press('End')
	await expect(link('GitHub repository')).toBeFocused()
	await page.keyboard.press('Home')
	await expect(link('Docs')).toBeFocused()
	// Escape from a link of the menu closes the dialog, as from anywhere in it.
	await page.keyboard.press('Escape')
	await expect(dialog).toBeHidden()
	await expect(menu).toBeFocused()
	// On a wider phone, the links that the bar shows leave the menu, and the keys skip them.
	await page.setViewportSize({ width: 480, height: 700 })
	await menu.click()
	await link('Docs').focus()
	await page.keyboard.press('End')
	await expect(link('Open as Markdown')).toBeFocused()
	await page.keyboard.press('ArrowDown')
	await expect(link('Open as Markdown')).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(page).toHaveURL(/\/docs\/behaviors\/fill-handle\.md$/)
})

test('widening an open menu restores the desktop page list without moving the article', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 700 })
	await page.goto('/docs/reference/columns')
	await page.getByRole('button', { name: 'Menu', exact: true }).click()
	await expect(page.getByRole('dialog')).toBeVisible()
	await page.setViewportSize({ width: 1440, height: 700 })
	await expect(page.getByRole('dialog')).toBeHidden()
	const current = page
		.getByRole('navigation', { name: 'Reference' })
		.locator('[aria-current="page"]')
	await expect(current).toHaveAttribute('href', '/docs/reference/columns')
	await expect(current).toBeInViewport()
	await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
})

test('the header searches page titles', async ({ page }) => {
	await page.goto('/docs')
	const site = page.getByRole('navigation', { name: 'Site', exact: true })
	await site.getByRole('button', { name: 'Search the docs' }).press('Enter')
	const query = page.getByRole('combobox', { name: 'Search pages' })
	await expect(query).toBeFocused()
	await query.fill('formula writer')
	await page.getByRole('option', { name: 'A formula writer', exact: true }).click()
	await expect(page).toHaveURL(/\/docs\/data-sheet\/formula-writer$/)
})

test('the documentation frame holds its desktop, tablet and phone measurements', async ({
	page,
}) => {
	await page.goto('/docs/frameworks/vue')
	for (const [width, header, gutter] of [
		[1440, 70, 40],
		[1100, 70, 40],
		[390, 56, 24],
	] as const) {
		await page.setViewportSize({ width, height: 900 })
		const title = page.getByRole('main').getByRole('heading', { level: 1 })
		await expect(title).toBeInViewport()
		const content = await title.boundingBox()
		const bar = await page.getByRole('banner').boundingBox()
		expect(bar?.height).toBe(header)
		expect(content?.y).toBe(header + (width < 1024 ? 32 : 40))
		const available = bar?.width ?? 0
		const x =
			width === 1440
				? gutter + 256 + (available - 2 * gutter - 256 - 253 - 672) / 2 + gutter
				: width === 1100
					? 2 * gutter + 256
					: gutter
		expect(content?.x).toBe(x)
	}
})

test('the outline stays reachable when only two columns fit', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 800 })
	await page.goto('/docs/first-table')
	await expect(page.getByRole('navigation', { name: 'Docs' })).toBeVisible()
	await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeHidden()
	const outline = page.getByRole('list', { name: 'On this page' })
	await outline.getByRole('link', { name: 'Add looks' }).press('Enter')
	await expect(page).toHaveURL(/\/docs\/first-table#add-looks$/)
	await page.reload()
	const heading = page.getByRole('heading', { name: 'Add looks' })
	await expect(heading).toBeInViewport()
	const top = (await heading.boundingBox())?.y ?? 0
	const bar = await page.getByRole('navigation', { name: 'Site' }).boundingBox()
	expect(top).toBeGreaterThanOrEqual(bar?.height ?? 1)
})

test('the text of the shell and of a code block holds 4.5 to 1', async ({ page }) => {
	await page.goto('/docs/first-table')
	await example(page, 'first-table/people').getByRole('tab', { name: 'Code' }).click()
	const texts = page.locator(
		[
			'.pages a',
			'.sidebar a',
			'.group-title',
			'.toc a',
			'.toc-title',
			'.prose :is(h1, h2, p, li, th, td, code, a)',
			'[data-slot="tabs-tab"]',
			'.example-file',
			'.example figcaption',
			'.pager a',
			'.pager-hint',
			'.shiki span span',
		].join(', '),
	)
	const count = await texts.count()
	expect(count).toBeGreaterThan(100)
	const low: string[] = []
	for (let index = 0; index < count; index++) {
		const text = texts.nth(index)
		if (!(await text.isVisible())) continue
		const ratio = await contrastOf(text, 'text')
		if (ratio < 4.5) low.push(`${await text.textContent()}: ${ratio.toFixed(2)}`)
	}
	expect(low).toEqual([])
})

// One test for each page of a guide: its example does the main thing that its caption says.
// A table with tree rows or group rows is a treegrid, so the name finds both.
const grid = (page: Page, example: string, name: string) =>
	page.locator(
		`[data-example="${example}"] :is([role="grid"], [role="treegrid"])[aria-label="${name}"]`,
	)
const firstCells = (table: ReturnType<typeof grid>) =>
	table
		.locator('tbody tr')
		.evaluateAll((rows) => rows.map((row) => row.querySelector('td')?.textContent?.trim()))

test('Columns: a header group spans its columns, and a pinned column has its attribute', async ({
	page,
}) => {
	await page.goto('/docs/guides/column-definitions')
	const books = grid(page, 'column-definitions/formats', 'Books and their sales')
	await expect(books.getByRole('columnheader', { name: 'Sales' })).toHaveAttribute('colspan', '3')
	await expect(books.locator('td[data-column="price"]').first()).toHaveText('$18.50')
	await books.getByRole('button', { name: 'Copies' }).click()
	expect(await firstCells(books)).toEqual(['Small Hours', 'The River Road', 'Salt and Iron'])

	const example = page.locator('[data-example="column-definitions/layout"]')
	const cities = grid(page, 'column-definitions/layout', 'Cities')
	await example.getByRole('button', { name: 'Hide the country' }).click()
	await expect(cities.locator('th[data-column="country"]')).toHaveCount(0)
	await example.getByRole('button', { name: 'Pin the city' }).click()
	await expect(cities.locator('td[data-column="name"]').first()).toHaveAttribute(
		'data-pinned',
		'start',
	)
})

test('Cells and slots: a column slot, a header slot and a footer slot fill their cells', async ({
	page,
}) => {
	await page.goto('/docs/guides/cells-and-slots')
	const table = grid(page, 'cells-and-slots/slots', 'Tasks of the week')
	await expect(table.locator('td[data-column="state"] mark').first()).toHaveText('Doing')
	await expect(table.locator('td[data-column="state"]').first()).toHaveClass('state')
	await expect(table.getByRole('columnheader', { name: 'Hours (sum below)' })).toBeVisible()
	await expect(table.locator('tfoot')).toContainText('All tasks')
	await expect(table.locator('tfoot td[data-column="hours"]')).toHaveText('10')
})

test('State and events: a sort reports its reason, and a refused sort changes nothing', async ({
	page,
}) => {
	await page.goto('/docs/guides/state-and-events')
	const example = page.locator('[data-example="state-and-events/controlled"]')
	const table = grid(page, 'state-and-events/controlled', 'Goals of the season')
	await table.getByRole('button', { name: 'Player' }).click()
	await expect(example.getByRole('status')).toHaveText('name up, by press')
	await table.getByRole('button', { name: 'Club' }).click()
	await expect(example.getByRole('status')).toContainText('Refused')
	await expect(table.getByRole('columnheader', { name: 'Player' })).toHaveAttribute(
		'aria-sort',
		'ascending',
	)
	await expect(table.getByRole('columnheader', { name: 'Club' })).toHaveAttribute(
		'aria-sort',
		'none',
	)
})

test('Controller and view: buttons beside the table sort and filter, and the view follows', async ({
	page,
}) => {
	await page.goto('/docs/guides/controller-and-view')
	const example = page.locator('[data-example="controller-and-view/outside"]')
	const table = grid(page, 'controller-and-view/outside', 'Departures')
	await example.getByRole('button', { name: 'Most delayed first' }).click()
	expect((await firstCells(table))[0]).toBe('BA 795')
	await example.getByRole('button', { name: 'Only delayed' }).click()
	await expect(example.getByRole('status')).toHaveText('3 of 5 flights, sorted by delay')
	await example.getByRole('button', { name: 'Every flight' }).click()
	await expect(table.locator('tbody tr')).toHaveCount(5)
})

test('Sort, filter and search: two columns sort, a search waits, facets follow the other list', async ({
	page,
}) => {
	await page.goto('/docs/guides/sort-filter-and-search')
	const runners = grid(page, 'sort-filter-and-search/sort', 'Results of the 10 km run')
	await runners.getByRole('button', { name: 'Club' }).click()
	await runners.getByRole('button', { name: '10 km' }).click({ modifiers: ['Shift'] })
	expect(await firstCells(runners)).toEqual([
		'Jack Ellis',
		'Cleo Vance',
		'Rosa Diaz',
		'Ben Nolan',
		'Ivy Adams',
	])
	await expect(runners.getByRole('columnheader', { name: /10 km/ })).toHaveAttribute(
		'data-sort-index',
		'2',
	)

	const search = page.locator('[data-example="sort-filter-and-search/search"]')
	await search.getByRole('searchbox', { name: 'Search the members' }).fill('desi')
	await expect(search.getByRole('status')).toHaveText('2 members found')
	await expect(
		grid(page, 'sort-filter-and-search/search', 'Members of the team').locator('tbody tr'),
	).toHaveCount(2)

	const facets = page.locator('[data-example="sort-filter-and-search/facets"]')
	await facets.getByRole('button', { name: /^Northway/ }).click()
	await expect(facets.getByRole('group', { name: 'Color' })).toContainText('Black (2)')
	await facets.getByRole('button', { name: /^Black/ }).click()
	await expect(
		grid(page, 'sort-filter-and-search/facets', 'Running shoes').locator('tbody tr'),
	).toHaveCount(2)
})

test('Groups and totals: a group opens, and each group row has its totals', async ({ page }) => {
	await page.goto('/docs/guides/groups-and-totals')
	const table = grid(page, 'groups-and-totals/groups', 'Sales by region')
	const south = table.locator('tr[data-kind="group"]').nth(1)
	await expect(south.locator('[data-kind="group-total"]').first()).toHaveText('10')
	await expect(table.locator('tbody tr')).toHaveCount(4)
	await south.getByRole('button').click()
	await expect(table.locator('tbody tr')).toHaveCount(7)
	await expect(table.locator('tfoot')).toContainText('€47,750.00')
})

test('Pages and server mode: the pages move, and the server answers with its page', async ({
	page,
}) => {
	await page.goto('/docs/guides/pages-and-server-mode')
	const pages = page.locator('[data-example="pages-and-server-mode/pages"]')
	await pages.getByRole('button', { name: /3/ }).click()
	await expect(pages.getByRole('status')).toHaveText('Page 3 of 5, 23 invoices')
	expect((await firstCells(grid(page, 'pages-and-server-mode/pages', 'Invoices')))[0]).toBe(
		'INV-1011',
	)

	const server = page.locator('[data-example="pages-and-server-mode/server"]')
	const people = grid(page, 'pages-and-server-mode/server', 'People from a server')
	await expect(server.getByRole('status')).toHaveText('Page 1 of 8')
	await server.getByRole('button', { name: 'Next' }).click()
	await expect(server.getByRole('status')).toHaveText('Page 2 of 8')
	expect((await firstCells(people))[0]).toBe('Person 6')
	await people.getByRole('button', { name: 'Score' }).click()
	await expect(server.getByRole('status')).toHaveText('Page 1 of 8')
	await expect(people.locator('tbody tr td[data-column="score"]').first()).toHaveText('0')

	const more = page.locator('[data-example="pages-and-server-mode/more"]')
	const orders = grid(page, 'pages-and-server-mode/more', 'Orders, loaded as you scroll')
	// A table far below the screen asks for nothing until the page comes near it.
	await more.scrollIntoViewIfNeeded()
	await expect(more.getByRole('status')).toHaveText('25 orders, more below')
	const frame = orders.locator('xpath=..')
	await frame.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
	await expect(more.getByRole('status')).toHaveText('50 orders, more below')
	await orders.getByRole('button', { name: 'Total' }).click()
	await expect(more.getByRole('status')).toHaveText('25 orders, more below')
	expect(await frame.evaluate((el) => el.scrollTop)).toBe(0)
	await expect(orders.locator('tbody td[data-column="total"]').first()).toHaveText('20')
})

test('Rows: a folder opens, a detail row opens, a row pins, and the window jumps', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/tree-rows')
	const files = grid(page, 'tree-rows/tree', 'Files of a project')
	await files.getByRole('button', { name: 'Folder docs' }).click()
	await expect(files.locator('tbody tr')).toHaveCount(6)

	// Two actions in one press: the second starts from the first, not from the last render.
	const fromCode = page.locator('[data-example="tree-rows/from-code"]')
	const offices = grid(page, 'tree-rows/from-code', 'Offices by region')
	await fromCode.getByRole('button', { name: 'Show Germany' }).click()
	await expect(offices.locator('tbody tr')).toHaveCount(6)
	await expect(offices.locator('tbody')).toContainText('Berlin')
	await expect(offices.locator('tbody')).toContainText('Munich')
	await expect(fromCode.getByText('Open: eu, eu/de')).toBeVisible()
	await fromCode.getByRole('button', { name: 'Close Europe' }).click()
	await expect(offices.locator('tbody tr')).toHaveCount(2)
	await expect(fromCode.getByText('Open: eu/de')).toBeVisible()

	await page.goto('/docs/behaviors/detail-rows')
	const orders = grid(page, 'detail-rows/detail', 'Orders with notes')
	await orders.getByRole('button', { name: 'Note of Sola' }).click()
	await expect(orders.locator('tr[data-kind="detail"]')).toHaveText(
		'Ten days late. Send a reminder today.',
	)
	await expect(orders.getByRole('button', { name: 'Note of Northway' })).toHaveCount(0)

	await page.goto('/docs/behaviors/pinned-rows')
	const products = grid(page, 'pinned-rows/pinned', 'Products, the pinned ones on top')
	await products.getByRole('button', { name: 'Pin Honey to the top' }).click()
	expect((await firstCells(products)).slice(0, 2)).toEqual(['★ Dark coffee', '★ Honey'])

	await page.goto('/docs/behaviors/row-window')
	const example = page.locator('[data-example="row-window/window"]')
	const readings = grid(page, 'row-window/window', 'Ten thousand readings')
	// The jump scrolls the frame of the table, not the page: bring the whole frame into view first.
	await readings.evaluate((el) => el.parentElement?.scrollIntoView({ block: 'center' }))
	await example.getByRole('button', { name: 'Row 5,000' }).click()
	await expect(
		readings.locator('td[data-column="number"]', { hasText: /^5,000$/ }),
	).toBeInViewport()
	expect(await readings.locator('tbody tr[data-kind="row"]').count()).toBeLessThan(60)

	const weeks = page.locator('[data-example="row-window/columns"]')
	const sales = grid(page, 'row-window/columns', 'Sales of each week')
	await sales.evaluate((el) => el.parentElement?.scrollIntoView({ block: 'center' }))
	const counted = async () =>
		Number((await weeks.getByText(/^Columns in the page/).innerText()).match(/\d+/)?.[0])
	expect(await counted()).toBeLessThan(16)
	await sales.evaluate((el) => {
		if (el.parentElement) el.parentElement.scrollLeft = 4000
	})
	await expect(sales.locator('th[data-column="w46"]')).toBeVisible()
	expect(await counted()).toBeLessThan(16)
	await sales.locator('td[data-column="w46"]').first().click()
	await page.keyboard.press('End')
	await expect(sales.locator('td[data-column="w104"]').first()).toBeFocused()
	await expect(sales.locator('td[data-column="w104"]').first()).toBeInViewport()
})

test('Selection and keyboard: a box picks a row, the header picks all, a locked row stays out', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/row-selection')
	const example = page.locator('[data-example="row-selection/select"]')
	const table = grid(page, 'row-selection/select', 'Inbox')
	await table.getByRole('checkbox', { name: 'Pick the mail from Ada' }).click()
	await expect(example.getByRole('status')).toHaveText('1 picked')
	await expect(table.getByRole('checkbox', { name: 'Pick every mail' })).toHaveAttribute(
		'aria-checked',
		'mixed',
	)
	await table.getByRole('checkbox', { name: 'Pick every mail' }).click()
	await expect(example.getByRole('status')).toHaveText('3 picked')
	await expect(table.locator('tr[aria-selected="true"]')).toHaveCount(3)

	// Space on a cell selects its row, as the keys of the page say.
	await table.locator('tr[aria-selected="true"]').first().locator('td').nth(1).click()
	await page.keyboard.press('Space')
	await expect(example.getByRole('status')).toHaveText('2 picked')
})

test('Editing: a price saves with Enter, and a price below zero keeps the editor open', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/cell-editing')
	const example = page.locator('[data-example="cell-editing/prices"]')
	const table = grid(page, 'cell-editing/prices', 'Prices')
	const price = table.locator('td[data-column="price"]').first()
	await price.dblclick()
	await page.keyboard.press('ControlOrMeta+a')
	await page.keyboard.type('7')
	await page.keyboard.press('Enter')
	await expect(price).toHaveText('7.00')
	await expect(example.getByRole('status')).toHaveText('Green tea: Price 6.5 to 7, by enter-key')

	await price.dblclick()
	await page.keyboard.press('ControlOrMeta+a')
	await page.keyboard.type('-1')
	await page.keyboard.press('Enter')
	await expect(table.locator('[data-slot="table-editor"]')).toHaveAttribute('aria-invalid', 'true')
	await expect(table.locator('[data-slot="table-edit-error"]')).toHaveText(
		'A price is a number, zero or more.',
	)
	await page.keyboard.press('Escape')
	await expect(price).toHaveText('7.00')
})

test('Editing: in the entry mode Tab walks the cells, and Save and Cancel act on the draft', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/entry-mode')
	const example = page.locator('[data-example="entry-mode/entry"]')
	const table = grid(page, 'entry-mode/entry', 'Shifts')
	const day = table.locator('td[data-column="day"]').first()
	const hours = table.locator('td[data-column="hours"]').first()
	// Out of the mode, a press opens no editor.
	await day.click()
	await expect(table.locator('[data-slot="table-editor"]')).toHaveCount(0)

	await example.getByRole('button', { name: 'Edit' }).click()
	await expect(table).toHaveAttribute('data-entry', '')
	await day.click()
	await page.keyboard.press('ControlOrMeta+a')
	await page.keyboard.type('Sunday')
	await page.keyboard.press('Tab')
	await expect(hours).toBeFocused()
	await page.keyboard.type('7')
	await page.keyboard.press('Tab')
	await expect(day).toHaveText('Sunday')
	await expect(hours).toHaveText('7.00')
	await expect(day).toHaveClass(/changed/)
	await expect(example.getByText('2 changed')).toBeVisible()

	await example.getByRole('button', { name: 'Cancel' }).click()
	await expect(day).toHaveText('Monday')
	await expect(hours).toHaveText('8.00')
	await expect(table).not.toHaveAttribute('data-entry')

	await example.getByRole('button', { name: 'Edit' }).click()
	await day.click()
	await page.keyboard.press('ControlOrMeta+a')
	await page.keyboard.type('Sunday')
	await page.keyboard.press('Tab')
	await example.getByRole('button', { name: 'Save' }).click()
	await expect(example.getByRole('status')).toHaveText('Saved 1 cell.')
	await expect(day).toHaveText('Sunday')
	await expect(day).not.toHaveClass(/changed/)
})

test('Editing: in the entry mode a press on another cell after a change saves it and opens the pressed cell', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/entry-mode')
	const example = page.locator('[data-example="entry-mode/entry"]')
	const table = grid(page, 'entry-mode/entry', 'Shifts')
	const input = table.locator('[data-slot="table-editor"]')
	const at = (row: number, column: string) => table.locator(`td[data-column="${column}"]`).nth(row)
	await example.getByRole('button', { name: 'Edit' }).click()
	// A cell of the same row.
	await at(1, 'day').click()
	await input.fill('Sunday')
	await at(1, 'hours').click()
	await expect(at(1, 'day')).toHaveText('Sunday')
	await expect(at(1, 'hours')).toHaveAttribute('data-editing', '')
	await expect(input).toBeFocused()
	await expect(input).toHaveValue('6.5')
	// A cell of another row.
	await input.fill('7')
	await at(2, 'note').click()
	await expect(at(1, 'hours')).toHaveText('7.00')
	await expect(at(2, 'note')).toHaveAttribute('data-editing', '')
	await expect(input).toBeFocused()
	await expect(example.getByText('2 changed')).toBeVisible()
})

test('Export: the CSV holds the text of the screen and the totals, without the id', async ({
	page,
}) => {
	await page.goto('/docs/guides/export')
	const example = page.locator('[data-example="export/files"]')
	await example.getByRole('button', { name: 'Show the CSV' }).click()
	const csv = await example.getByTestId('csv').textContent()
	// The file starts with a byte order mark, so Excel reads it as UTF-8.
	expect(csv?.startsWith('\uFEFF')).toBe(true)
	expect(csv?.slice(1).split(/\r?\n/).slice(0, 2)).toEqual([
		'Customer,City,Total',
		'Northway,Oslo,"1,240.00"',
	])
	expect(csv).not.toContain('Id')
	const download = page.waitForEvent('download')
	await example.getByRole('button', { name: 'Download Excel' }).click()
	expect((await download).suggestedFilename()).toBe('orders.xlsx')
})

test('Agents: an agent sorts the table by its name, and a wrong column is refused with the list', async ({
	page,
}) => {
	await page.goto('/docs/agents')
	await expect(
		page
			.getByRole('article')
			.locator('a[href="https://ui-sdk.dev/docs/agents/connect-an-agent"]')
			.first(),
	).toHaveText('Connect an agent')
	const example = page.locator('[data-example="agents/agent"]')
	const table = grid(page, 'agents/agent', 'Ships in port')
	await example.getByRole('button', { name: 'Heaviest first' }).click()
	await expect(example.getByRole('status')).toHaveText('sortBy done.')
	expect((await firstCells(table))[0]).toBe('Blue Heron')
	await example.getByRole('button', { name: 'Sort by weight' }).click()
	await expect(example.getByRole('status')).toContainText(
		'No column "weight" to sort by. Columns: name, port, tons.',
	)
})

test('the text of a page with tables in its examples holds 4.5 to 1', async ({ page }) => {
	await page.goto('/docs/guides/groups-and-totals')
	const texts = page.locator('.example-preview :is(th, td, button, p)')
	const low: string[] = []
	for (let index = 0; index < (await texts.count()); index++) {
		const text = texts.nth(index)
		if (!(await text.isVisible()) || !(await text.textContent())?.trim()) continue
		const ratio = await contrastOf(text, 'text')
		if (ratio < 4.5) low.push(`${await text.textContent()}: ${ratio.toFixed(2)}`)
	}
	expect(low).toEqual([])
})

test('The sheet options: a character opens the editor, Delete clears, Undo brings it back, and a footer changes its function', async ({
	page,
}) => {
	await page.goto('/docs/data-sheet/options')
	const example = page.locator('[data-example="sheet-options/sheet"]')
	const table = grid(page, 'sheet-options/sheet', 'Stock of the shop')
	const price = table.locator('td[data-column="price"]').first()
	await price.click()
	await page.keyboard.type('5')
	await expect(table.locator('[data-slot="table-editor"]')).toHaveValue('5')
	await page.keyboard.press('Enter')
	await expect(price).toHaveText('5.00')
	await expect(table.locator('td[data-column="price"]').nth(1)).toBeFocused()
	await page.keyboard.press('Shift+ArrowDown')
	await page.keyboard.press('Delete')
	await expect(table.locator('td[data-column="price"]').nth(2)).toHaveText('')
	await example.getByRole('button', { name: 'Undo' }).click()
	await expect(table.locator('td[data-column="price"]').nth(2)).toHaveText('1.20')

	const trips = grid(page, 'sheet-options/totals', 'Trips of the year')
	await trips.getByRole('button', { name: 'mean of Nights' }).click()
	await expect(trips.locator('tfoot td[data-column="nights"]')).toContainText('3')
	await expect(trips.locator('tfoot td[data-column="nights"]')).toHaveAttribute(
		'data-aggregate',
		'mean',
	)
})

test('Range, copy and paste: Shift with an arrow selects a range, the summary adds it, and a paste copies it', async ({
	page,
}) => {
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
	await page.goto('/docs/behaviors/cell-range')
	const example = page.locator('[data-example="cell-range/range"]')
	const table = grid(page, 'cell-range/range', 'Hours of the week')
	await table.locator('td[data-column="mon"]').first().click()
	await page.keyboard.press('Shift+ArrowRight')
	await page.keyboard.press('Shift+ArrowRight')
	await expect(table.locator('td[data-selected]')).toHaveCount(3)
	await expect(example.getByTestId('summary')).toHaveText('3 cells, sum 21.5, average 7.17')
	await page.keyboard.press('ControlOrMeta+c')
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('7.5\t8\t6')
	await table.locator('td[data-column="mon"]').nth(2).click()
	await page.keyboard.press('ControlOrMeta+v')
	await expect(table.locator('tbody tr').nth(2)).toHaveText('Cleo7.508.006.00')
})

test('Fill: two rows go on as a series of weeks and days, and the rooms repeat', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/fill-handle')
	const example = page.locator('[data-example="fill-handle/fill"]')
	const table = grid(page, 'fill-handle/fill', 'Lessons of a course')
	await example.getByRole('button', { name: 'Fill down from two rows' }).click()
	await expect(table.locator('td[data-column="week"]')).toHaveText(['1', '2', '3', '4', '5'])
	await expect(table.locator('td[data-column="day"]')).toHaveText([
		'2027-01-04',
		'2027-01-11',
		'2027-01-18',
		'2027-01-25',
		'2027-02-01',
	])
	await expect(table.locator('td[data-column="room"]')).toHaveText(['A1', 'B2', 'A1', 'B2', 'A1'])
	await expect(table.locator('[data-slot="table-fill-handle"]')).toHaveCount(1)
})

test('History: three edits come back one by one with Undo, each as a report with the reason undo', async ({
	page,
}) => {
	await page.goto('/docs/behaviors/undo-and-redo')
	const example = page.locator('[data-example="undo-and-redo/undo"]')
	const table = grid(page, 'undo-and-redo/undo', 'Meeting rooms')
	await example.getByRole('button', { name: 'Add a seat' }).click()
	await expect(table.locator('td[data-column="seats"]')).toHaveText(['9', '13', '5'])
	await expect(example.getByRole('status')).toContainText('Step 3 of 3')
	await example.getByRole('button', { name: 'Undo' }).click()
	await expect(example.getByRole('status')).toHaveText('Step 2 of 3. Last report: undo: Birch 4')
	await example.getByRole('button', { name: 'Undo' }).click()
	await example.getByRole('button', { name: 'Undo' }).click()
	await expect(table.locator('td[data-column="seats"]')).toHaveText(['8', '12', '4'])
	await example.getByRole('button', { name: 'Redo' }).click()
	await expect(table.locator('td[data-column="seats"]').first()).toHaveText('9')
})

test('Formats: Percent and Bold change the selected cells, and the button shows Bold pressed', async ({
	page,
}) => {
	await page.goto('/docs/data-sheet/formats')
	const example = page.locator('[data-example="formats/formats"]')
	const table = grid(page, 'formats/formats', 'Funds')
	await expect(table.locator('td[data-column="year"]').nth(1)).toHaveAttribute(
		'data-color',
		'alert',
	)
	await table.locator('td[data-column="fee"]').first().click()
	await page.keyboard.press('Shift+ArrowDown')
	await page.keyboard.press('Shift+ArrowDown')
	await example.getByRole('button', { name: 'Percent' }).click()
	await expect(table.locator('td[data-column="fee"]')).toHaveText(['0.2%', '0.4%', '1.1%'])
	await example.getByRole('button', { name: 'Bold' }).click()
	await expect(table.locator('td[data-column="fee"][data-bold]')).toHaveCount(3)
	await expect(example.getByRole('button', { name: 'Bold' })).toHaveAttribute(
		'aria-pressed',
		'true',
	)
	await example.getByRole('button', { name: 'Clear' }).click()
	await expect(table.locator('td[data-column="fee"]').first()).toHaveText('0.0020')
})

test('Row numbers and letters: a letter selects its column, Shift on a number selects rows, and the corner every cell', async ({
	page,
}) => {
	await page.goto('/docs/data-sheet/row-numbers-and-letters')
	const example = page.locator('[data-example="row-numbers-and-letters/letters"]')
	const table = grid(page, 'row-numbers-and-letters/letters', 'Cities')
	await table.getByRole('columnheader', { name: 'A', exact: true }).click()
	await expect(example.getByRole('status')).toHaveText('3 by 1 cells')
	await expect(table.locator('th[data-kind="letter"][data-selected]')).toHaveText('A')
	await table.getByRole('rowheader', { name: 'Row 2' }).click()
	await table.getByRole('rowheader', { name: 'Row 3' }).click({ modifiers: ['Shift'] })
	await expect(example.getByRole('status')).toHaveText('2 by 3 cells')
	await table.getByRole('columnheader', { name: 'All cells' }).click()
	await expect(example.getByRole('status')).toHaveText('3 by 3 cells')
	await expect(table.locator('th[data-row-header][data-selected]')).toHaveCount(0)
})

test('Formulas: a computed column sorts and adds up, a new price changes the totals, and the bar refuses a wrong function', async ({
	page,
}) => {
	await page.goto('/docs/data-sheet/formulas')
	const orders = grid(page, 'sheet-formulas/column', 'Orders')
	await expect(orders.locator('tbody td[data-column="total"]')).toHaveText([
		'156.00',
		'249.00',
		'60.00',
	])
	await expect(orders.locator('tbody td[data-column="band"]')).toHaveText([
		'medium',
		'large',
		'small',
	])
	await orders.getByRole('button', { name: 'Total' }).click()
	await expect(orders.locator('tbody td[data-column="total"]')).toHaveText([
		'60.00',
		'156.00',
		'249.00',
	])
	await expect(orders.locator('tfoot td[data-column="total"]')).toHaveText('465.00')

	const example = page.locator('[data-example="sheet-formulas/cells"]')
	const sheet = grid(page, 'sheet-formulas/cells', 'An order with formulas')
	await sheet.locator('td[data-column="price"]').first().click()
	await page.keyboard.type('49')
	await page.keyboard.press('Enter')
	await expect(sheet.locator('td[data-column="total"]').first()).toHaveText('196.00')
	await expect(sheet.locator('td[data-column="total"]').last()).toHaveText('551.00')

	await sheet.locator('td[data-column="total"]').last().click()
	await expect(example.getByTestId('address')).toHaveText('D4')
	const field = example.getByRole('textbox', { name: 'Formula of the active cell' })
	await expect(field).toHaveValue('=SUM(D1:D3)')
	await field.fill('=SUMM(D1:D3)')
	await field.press('Enter')
	await expect(example.locator('form p[role="status"]')).toContainText('SUMM')
	await expect(field).toHaveAttribute('aria-invalid', 'true')
	await expect(sheet.locator('td[data-column="total"]').last()).toHaveText('551.00')
})

test('An Excel file with formulas: the file holds the formula of each profit cell, with its result', async ({
	page,
}) => {
	await page.addInitScript(() => {
		const files: Blob[] = []
		Object.assign(window, { exported: files })
		const create = URL.createObjectURL.bind(URL)
		URL.createObjectURL = (blob: Blob | MediaSource) => {
			if (blob instanceof Blob) files.push(blob)
			return create(blob)
		}
	})
	await page.goto('/docs/data-sheet/excel-formulas')
	const example = page.locator('[data-example="excel-formulas/file"]')
	await expect(grid(page, 'excel-formulas/file', 'Profit by month')).toBeVisible()
	const download = page.waitForEvent('download')
	await example.getByRole('button', { name: 'Download Excel' }).click()
	expect((await download).suggestedFilename()).toBe('profit.xlsx')
	// The sheet of the file, unzipped in the page.
	const sheet = await page.evaluate(async () => {
		const blob = (window as unknown as { exported: Blob[] }).exported[0]
		if (!blob) return null
		const bytes = new Uint8Array(await blob.arrayBuffer())
		const view = new DataView(bytes.buffer)
		const end = bytes.length - 22
		let at = view.getUint32(end + 16, true)
		for (let index = 0; index < view.getUint16(end + 10, true); index++) {
			const method = view.getUint16(at + 10, true)
			const packed = view.getUint32(at + 20, true)
			const nameLength = view.getUint16(at + 28, true)
			const local = view.getUint32(at + 42, true)
			const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength))
			if (name === 'xl/worksheets/sheet1.xml') {
				const start = local + 30 + nameLength + view.getUint16(local + 28, true)
				const body = bytes.subarray(start, start + packed)
				if (method === 0) return new TextDecoder().decode(body)
				const stream = new Blob([body]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
				return await new Response(stream).text()
			}
			at += 46 + nameLength
		}
		return null
	})
	expect(sheet).toMatch(/<c r="D2"(?: s="\d+")?><f>B2-C2<\/f><v>3100<\/v><\/c>/)
	expect(sheet).toMatch(/<c r="D4"(?: s="\d+")?><f>B4-C4<\/f><v>4050<\/v><\/c>/)
})

test('no part of an example lies over the bar of the site while the page scrolls', async ({
	page,
}) => {
	for (const [id, name] of [
		['pinned-rows', 'pinned-rows/pinned'],
		['styling', 'styling/sticky'],
		['row-window', 'row-window/window'],
	] as const) {
		await page.goto(`/${addressOf(id)}`)
		const table = page.locator(`[data-example="${name}"] [data-slot="table"]`)
		await expect(table).toBeVisible()
		// The top of the table goes up under the bar, and the page goes on scrolling past it.
		for (const under of [10, 60, 120]) {
			await table.evaluate((element, by) => {
				const top = element.getBoundingClientRect().top + scrollY
				scrollTo({ top: top + by - 20, behavior: 'instant' })
			}, under)
			const box = await table.boundingBox()
			const onTop = await page.evaluate(
				({ x }) => {
					const bar = document.querySelector('.pages')?.getBoundingClientRect()
					if (!bar) return 'no bar'
					const found = document.elementFromPoint(x, bar.top + bar.height / 2)
					return found?.closest('.pages') ? 'bar' : (found?.outerHTML.slice(0, 80) ?? 'nothing')
				},
				{ x: (box?.x ?? 0) + (box?.width ?? 0) / 2 },
			)
			expect(onTop, `${name}, ${under}px under the bar`).toBe('bar')
		}
	}
})

test('an open editor keeps the width of its column and the height of its row, also with a long text', async ({
	page,
}) => {
	const cases = [
		{ page: 'cell-editing', example: 'cell-editing/prices', column: 'price' },
		{ page: 'cell-range', example: 'cell-range/range', column: 'mon' },
	]
	for (const item of cases) {
		await page.goto(`/${addressOf(item.page)}`)
		const example = page.locator(`[data-example="${item.example}"]`)
		const cell = example.locator(`td[data-column="${item.column}"]`).first()
		const size = async () => {
			const box = await cell.boundingBox()
			return { width: box?.width, height: box?.height }
		}
		const before = await size()
		await cell.dblclick()
		const editor = example.locator('[data-slot="table-editor"]')
		await expect(editor).toBeFocused()
		expect(await size(), `${item.example}, open`).toEqual(before)
		await editor.fill('A text much longer than any value of this column')
		expect(await size(), `${item.example}, a long text`).toEqual(before)
		const field = await editor.boundingBox()
		expect(field?.width, `${item.example}, the field fills its cell`).toBe(before.width)
	}
})

test('the controls of an example hold their contrast: text 4.5 to 1, edges and marks 3 to 1', async ({
	page,
}) => {
	const low: string[] = []
	const check = async (
		what: string,
		kind: 'text' | 'border' | 'fill',
		locator: Locator,
		least: number,
	) => {
		const ratio = await contrastOf(locator, kind)
		if (ratio < least) low.push(`${what} (${kind}): ${ratio.toFixed(2)}`)
	}

	await page.goto('/docs/guides/pages-and-server-mode')
	const pages = page.locator('[data-example="pages-and-server-mode/pages"]')
	await pages.getByRole('button', { name: '3', exact: true }).click()
	const current = pages.locator('[aria-current="page"]')
	await expect(current).toHaveText('3')
	await check('a button', 'text', pages.getByRole('button', { name: 'Next' }), 4.5)
	await check('a button', 'border', pages.getByRole('button', { name: 'Next' }), 3)
	await check('the current page', 'text', current, 4.5)
	await check('the current page', 'fill', current, 3)
	const server = page.locator('[data-example="pages-and-server-mode/server"]')
	await check('a disabled button', 'text', server.getByRole('button', { name: 'Previous' }), 4.5)

	await page.goto('/docs/behaviors/row-selection')
	const inbox = page.locator('[data-example="row-selection/select"]')
	await inbox.getByRole('checkbox', { name: 'Pick the mail from Ada' }).click()
	await check(
		'a box',
		'border',
		inbox.getByRole('checkbox', { name: 'Pick the mail from Maya' }),
		3,
	)
	await check(
		'a checked box',
		'fill',
		inbox.getByRole('checkbox', { name: 'Pick the mail from Ada' }),
		3,
	)

	await page.goto('/docs/guides/sort-filter-and-search')
	const facets = page.locator('[data-example="sort-filter-and-search/facets"]')
	const northway = facets.getByRole('button', { name: /^Northway/ })
	await northway.click()
	await expect(northway).toHaveAttribute('aria-pressed', 'true')
	await check('a pressed button', 'text', northway, 4.5)
	await check('a pressed button', 'fill', northway, 3)
	await check('the label of a group', 'text', facets.locator('#facet-brand'), 4.5)
	const field = page.getByRole('searchbox', { name: 'Search the members' })
	await check('a text field', 'border', field, 3)

	expect(low).toEqual([])
})

test('Table components: a table from the parts has the roles of a grid, and the arrow keys move focus', async ({
	page,
}) => {
	await page.goto('/docs/components')
	const table = grid(page, 'table-components/parts', 'Planets and their moons')
	await expect(table.getByRole('columnheader')).toHaveText(['Planet', 'Moons'])
	await expect(table.getByRole('row').nth(2)).toHaveAttribute('aria-rowindex', '3')
	await table.getByRole('gridcell', { name: 'Mars' }).click()
	await page.keyboard.press('ArrowRight')
	await expect(table.getByRole('gridcell', { name: '2', exact: true })).toBeFocused()
	await page.keyboard.press('ArrowDown')
	await expect(table.getByRole('gridcell', { name: '95' })).toBeFocused()
})

test('A styled table for an app: the search, the box of a column and the pages work from outside the table', async ({
	page,
}) => {
	await page.goto('/docs/guides/styled-table')
	const example = page.locator('[data-example="styled-table/toolbar"]')
	const table = grid(page, 'styled-table/toolbar', 'Books')
	await expect(table.locator('tbody tr')).toHaveCount(2)
	await expect(example.getByRole('status')).toHaveText('Page 1 of 3')
	await example.getByRole('button', { name: 'Next' }).click()
	await expect(example.getByRole('status')).toHaveText('Page 2 of 3')

	await example.getByRole('checkbox', { name: 'Year' }).click()
	await expect(table.locator('th[data-column="year"]')).toHaveCount(0)
	await expect(example.getByRole('checkbox', { name: 'Title' })).toHaveCount(0)

	await example.getByRole('searchbox', { name: 'Search the books' }).fill('Ashby')
	await expect(table.locator('tbody tr')).toHaveCount(2)
	await expect(example.getByRole('status')).toHaveText('Page 1 of 1')
})

test('the Reference link follows the saved choice, not the open guide or API route', async ({
	page,
}) => {
	await page.goto('/docs')
	const site = page.getByRole('navigation', { name: 'Site', exact: true })
	const framework = site.getByRole('combobox', { name: 'Framework', exact: true })
	const reference = site.getByRole('link', { name: 'Reference', exact: true })
	await expect(reference).toHaveAttribute('href', '/docs/reference/vue')
	await framework.click()
	await page.getByRole('option', { name: 'Web Components', exact: true }).click()
	await expect(reference).toHaveAttribute('href', '/docs/reference/web-components')
	await page.reload()
	for (const route of ['introduction', 'react', 'api-solid']) {
		if (route !== 'introduction') await page.goto(`/${addressOf(route)}`)
		await expect(page).toHaveURL(new RegExp(`/${addressOf(route)}$`))
		await expect(framework).toHaveText('Web Components')
		await expect(reference).toHaveAttribute('href', '/docs/reference/web-components')
	}
	await reference.click()
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Web Components API reference')
})

for (const obsolete of ['auto', 'invalid-framework']) {
	test(`the saved value ${obsolete} falls back to Vue`, async ({ page }) => {
		await page.addInitScript(
			(value) => localStorage.setItem('ui-sdk-table:setup-framework', value),
			obsolete,
		)
		await page.goto('/docs')
		await expect(page.getByRole('combobox', { name: 'Framework', exact: true })).toHaveText('Vue')
		await expect(page.getByRole('combobox', { name: 'Setup framework' })).toHaveText('Vue')
		await expect(page.locator('.setup-panel pre')).toContainText(
			'@ui-sdk/vue and @ui-sdk-table/vue',
		)
	})
}

test('a reference page shows the members of its types, and no marker is left on the page', async ({
	page,
}) => {
	await page.goto('/docs/reference/table')
	const props = page.locator('h2#props + ul > li')
	await expect(props.first()).toContainText('rows?')
	expect(await props.count()).toBeGreaterThan(50)
	await expect(page.locator('h2#props + ul')).toContainText(
		'defaultSort? (readonly SortRule[] | undefined): The sort at first',
	)
	await expect(page.locator('main, body').first()).not.toContainText('<Members')
	await page.goto('/docs/reference/columns')
	await expect(page.locator('h3#currencyformatoptions + p + ul')).toContainText('currencyDisplay?')
	await expect(page.locator('body')).not.toContainText('<Members')
})

test('A formula writer: a drag and the arrow keys write one range into the field, the hint marks its argument, and the list shows functions', async ({
	page,
}) => {
	await page.goto('/docs/data-sheet/formula-writer')
	const example = page.locator('[data-example="formula-writer/writer"]')
	const sheet = grid(page, 'formula-writer/writer', 'An order with a formula writer')
	const totals = sheet.locator('td[data-column="total"]')
	await totals.last().click()
	await expect(example.getByTestId('address')).toHaveText('D4')
	const field = example.getByRole('textbox', { name: 'Formula of the active cell' })
	await field.click()
	await page.keyboard.type('=SUM(')
	await expect(example.getByTestId('hint').locator('strong')).toHaveText('number1')
	await expect(sheet).toHaveAttribute('data-pick', '')

	const center = async (cell: Locator) => {
		const box = await cell.boundingBox()
		if (!box) throw new Error('The cell is not in view.')
		return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
	}
	// Near the bottom of the window, a drag scrolls the page; the example starts at the top.
	await example.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
	const from = await center(totals.nth(0))
	const to = await center(totals.nth(2))
	await page.mouse.move(from.x, from.y)
	await page.mouse.down()
	await page.mouse.move(to.x, to.y, { steps: 6 })
	await page.mouse.up()
	await expect(field).toHaveValue('=SUM(D1:D3')
	await expect(field).toBeFocused()
	await expect(sheet.locator('td[data-reference="0"]')).toHaveCount(3)
	// The table tells the edges of the block of a reference, so the example holds no map of places.
	await expect(totals.nth(0)).toHaveAttribute('data-reference-edge', 'top left right')
	await expect(totals.nth(1)).toHaveAttribute('data-reference-edge', 'left right')
	await expect(totals.nth(2)).toHaveAttribute('data-reference-edge', 'bottom left right')
	await expect(sheet.locator('td[data-picked]')).toHaveCount(3)
	await expect(example.getByTestId('address')).toHaveText('D4')

	await page.keyboard.type(')')
	await page.keyboard.press('Enter')
	await expect(totals.last()).toHaveText('511.00')

	await field.click()
	await field.press('Control+a')
	await page.keyboard.type('=D1+')
	await page.keyboard.press('ArrowLeft')
	await expect(field).toHaveValue('=D1+C4')
	await page.keyboard.press('Shift+ArrowUp')
	await expect(field).toHaveValue('=D1+C3:C4')
	await expect(example.locator('p[role="status"]')).toHaveText('Picked C3:C4')
	await expect(field).toBeFocused()
	await expect(example.getByTestId('address')).toHaveText('D4')
	await field.press('Escape')

	await field.click()
	await field.press('Control+a')
	await page.keyboard.type('=su')
	await expect(example.getByRole('list', { name: 'Functions' }).getByRole('button')).toHaveText([
		/^SUBSTITUTE/,
		/^SUM/,
		/^SUMIF/,
		/^SUMIFS/,
	])
	await example.getByRole('button', { name: /^SUMIF / }).click()
	await expect(field).toHaveValue('=SUMIF(')
	await expect(field).toBeFocused()
	await expect(example.getByTestId('hint').locator('strong')).toHaveText('range')
})
