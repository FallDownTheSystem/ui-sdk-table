import { expect, test, type Page } from '@playwright/test'
import { docAddresses, pageAt, redirectAddresses, siteAddresses, titleOf } from '../src/address'
import { groups } from '../src/docs/nav'

// Run by `playwright.static.config.ts` against the build, not the dev server,
// once at the root of the host and once in a folder. Every path here is
// relative to `baseURL`, the root of the site.

/** The text of the title of an HTML file. */
const titleIn = (html: string) => /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ''

test('every address answers with its own HTML file, also at x/ and x/index.html', async ({
	request,
}) => {
	const get = async (path: string) => {
		const response = await request.get(path)
		const html = await response.text()
		return { path, status: response.status(), html, title: titleIn(html) }
	}
	// A host that answers a path it does not know with the landing page shows its title.
	const landing = (await get('')).title
	expect(landing).toBe(titleOf('home'))
	const pages = siteAddresses().filter(({ address }) => address !== '')
	const wrongPages = await Promise.all(
		pages.map(async ({ address, id }) => {
			const answers = await Promise.all([address, `${address}/`, `${address}/index.html`].map(get))
			const title = answers[0]?.title ?? ''
			// The HTML of a page of the docs links the Markdown beside it; of another page, it has its title.
			const own = docAddresses.has(id)
				? (html: string) => html.includes(`${address}.md" />`)
				: () => title.startsWith(`${titleOf(id)} · `)
			return answers
				.filter((answer) => answer.status !== 200 || answer.title !== title || !own(answer.html))
				.map((answer) => `${answer.path}: ${answer.status} ${answer.title}`)
				.concat(title === landing ? [`${address}: the title of the landing page`] : [])
		}),
	)
	expect(wrongPages.flat()).toEqual([])
	// A redirect file has the title of the page it opens, not of the landing page.
	const wrongRedirects = await Promise.all(
		redirectAddresses().map(async ({ address, to }) => {
			const [target, ...answers] = await Promise.all(
				[to, address, `${address}/`, `${address}/index.html`].map(get),
			)
			return answers
				.filter(
					(from) => from.status !== 200 || from.title !== target?.title || from.title === landing,
				)
				.map((from) => `${from.path}: ${from.status} ${from.title}`)
		}),
	)
	expect(wrongRedirects.flat()).toEqual([])
})

test('an address that the site does not have answers 404 with a page that leads back, at any depth', async ({
	page,
	request,
	baseURL,
}) => {
	for (const path of ['nothing', 'docs/nothing', 'docs/guides/styling/nothing', 'test/a/b/c/']) {
		const response = await request.get(path)
		expect(response.status(), path).toBe(404)
		expect(await response.text(), path).toContain('<title>Page not found · ui-sdk-table</title>')
	}
	await page.goto('docs/guides/nothing')
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
	await expect(page.getByRole('link', { name: 'UI SDK Table home' })).toHaveAttribute(
		'href',
		new URL(at('', baseURL)).pathname,
	)
	await page.getByRole('link', { name: 'Read the docs' }).click()
	await expect(page).toHaveURL(at('docs', baseURL))
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Introduction')
})

/** The responses of the page that failed, while it loads. */
function failures(page: Page): string[] {
	const failed: string[] = []
	page.on('response', (response) => {
		if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`)
	})
	// A request that the next navigation stops is no fault of the host.
	page.on('requestfailed', (request) => {
		if (request.failure()?.errorText !== 'net::ERR_ABORTED') failed.push(`failed ${request.url()}`)
	})
	return failed
}

/** The address of the site as a whole URL, under the root that the project serves. */
const at = (path: string, base: string | undefined) => new URL(path, base).href

test('a reload of a page in a folder loads every file and shows the page', async ({
	page,
	baseURL,
}) => {
	const failed = failures(page)
	for (const [address, heading] of [
		['docs', 'Introduction'],
		['docs/guides/styling', 'Styling'],
		['docs/components/root', 'TableRoot'],
		['docs/reference/columns', 'ColumnDef'],
	] as const) {
		await page.goto(address)
		await expect(page.getByRole('heading', { level: 1 })).toContainText(heading)
		await page.reload()
		await expect(page.getByRole('heading', { level: 1 })).toContainText(heading)
		await expect(page).toHaveURL(at(address, baseURL))
	}
	expect(failed).toEqual([])
})

test('a folder, a trailing slash, an index.html, a path of the package docs and an old ?page= link open the canonical address', async ({
	page,
	baseURL,
}) => {
	const failed = failures(page)
	// The folder of every group, with and without its slash.
	const folders = groups.flatMap(({ path }) => {
		const to = pageAt(path)?.canonical ?? ''
		return [[path, to] as const, [`${path}/`, to] as const]
	})
	for (const [from, to, title] of [
		...folders.map(([from, to]) => [from, to, undefined] as const),
		['docs/guides/index.html', 'docs/guides', undefined],
		['docs/guides/styling/', 'docs/guides/styling', 'Styling · ui-sdk-table'],
		['docs/guides/styling/index.html', 'docs/guides/styling', 'Styling · ui-sdk-table'],
		['docs/styling?x=1#right-to-left', 'docs/guides/styling?x=1#right-to-left', undefined],
		['?page=styling', 'docs/guides/styling', 'Styling · ui-sdk-table'],
		['?page=sink&only=edit', 'sink?only=edit', 'Sink · ui-sdk-table'],
	] as const) {
		await page.goto(from)
		await expect(page, from).toHaveURL(at(to, baseURL))
		await expect(page.getByRole('heading', { level: 1 }).first(), from).toBeVisible()
		if (title) await expect(page, from).toHaveTitle(title)
	}
	expect(failed).toEqual([])
})

test('the links of the head keep their files when the address changes', async ({
	page,
	baseURL,
}) => {
	for (const [from, markdown] of [
		['docs/guides/index.html', 'docs/guides.md'],
		['docs/guides/styling/', 'docs/guides/styling.md'],
		['?page=styling', 'docs/guides/styling.md'],
		['?page=sink', undefined],
	] as const) {
		await page.goto(from)
		await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
		const links = await page.evaluate(() =>
			Object.fromEntries(
				[
					...document.head.querySelectorAll<HTMLLinkElement>('link[rel=icon], link[rel=alternate]'),
				].map((link) => [link.rel, link.href]),
			),
		)
		expect(links, from).toEqual({
			icon: at('favicon.svg', baseURL),
			...(markdown ? { alternate: at(markdown, baseURL) } : {}),
		})
	}
})

test('the links of the sidebar, an article, the header and the brand open their pages', async ({
	page,
	request,
	baseURL,
}) => {
	const failed = failures(page)
	await page.goto('docs/guides/styling')
	await page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Export' }).click()
	await expect(page).toHaveURL(at('docs/guides/export', baseURL))
	await page.goto('docs/components/root')
	// A link of an article is relative to the address of its page, so it works under any root.
	await page.getByRole('article').locator('a[href="../frameworks/vue"]').first().click()
	await expect(page).toHaveURL(at('docs/frameworks/vue', baseURL))
	const markdown = await page.getByRole('link', { name: 'Open as Markdown' }).getAttribute('href')
	expect(markdown).toBe(new URL(at('docs/frameworks/vue.md', baseURL)).pathname)
	expect((await request.get(at(markdown ?? '', baseURL))).ok()).toBe(true)
	await page
		.getByRole('navigation', { name: 'Sections' })
		.getByRole('link', { name: 'Behaviors' })
		.click()
	await expect(page).toHaveURL(at('docs/behaviors', baseURL))
	await page.getByRole('link', { name: 'UI SDK Table home' }).first().click()
	await expect(page).toHaveURL(at('', baseURL))
	expect(failed).toEqual([])
})

test('the Markdown beside a page and the docs of the package are files of the site', async ({
	request,
}) => {
	for (const path of ['docs.md', 'docs/guides/styling.md', 'docs/styling.md', 'docs/llms.txt']) {
		const response = await request.get(path)
		expect(response.ok(), path).toBe(true)
		expect(await response.text(), path).not.toContain('<!doctype html>')
	}
})
