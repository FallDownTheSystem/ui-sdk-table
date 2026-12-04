import { expect, test, type Page } from '@playwright/test'
import { docAddresses, redirectAddresses, siteAddresses, testPages } from '../src/address'

// Run by `playwright.static.config.ts` against the build, not the dev server,
// once at the root of the host and once in a folder. Every path here is
// relative to `baseURL`, the root of the site.

/** What only the HTML file of one address holds: the Markdown beside a page of the docs, or the title of the page. */
function marker(id: string): string {
	if (docAddresses.has(id)) return `type="text/markdown" href="`
	if (id === 'sink') return '<title>Sink · ui-sdk-table</title>'
	const test = testPages[id]
	return test ? `<title>${test.title} · ui-sdk-table</title>` : '<title>UI SDK Table</title>'
}

test('every address of the site answers with its own HTML file', async ({ request }) => {
	const wrong: string[] = []
	// `docs/guides` is a page and the folder of the guides: a host may answer it as either.
	const folders = new Set(
		siteAddresses().flatMap(({ address }) => {
			const parts = address.split('/')
			return parts.slice(0, -1).map((_, index) => parts.slice(0, index + 1).join('/'))
		}),
	)
	for (const { address, id } of siteAddresses()) {
		const asked = [address, ...(folders.has(address) ? [`${address}/`] : [])]
		for (const path of asked) {
			const response = await request.get(path)
			const html = await response.text()
			const markdown = docAddresses.has(id) ? `${address}.md" />` : ''
			if (!response.ok() || !html.includes(marker(id)) || !html.includes(markdown))
				wrong.push(`${path}: ${response.status()}`)
		}
	}
	for (const { address } of redirectAddresses()) {
		const response = await request.get(address)
		if (!response.ok() || !(await response.text()).includes('name="site-root"'))
			wrong.push(`${address}: ${response.status()}`)
	}
	expect(wrong).toEqual([])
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

test('a folder address, an index.html and an old ?page= link open the canonical address', async ({
	page,
	baseURL,
}) => {
	const failed = failures(page)
	for (const [from, to] of [
		['docs/guides/', 'docs/guides'],
		['docs/guides/index.html', 'docs/guides'],
		['docs/frameworks/', 'docs/frameworks/react'],
		['?page=styling', 'docs/guides/styling'],
		['?page=sink&only=edit', 'sink?only=edit'],
	] as const) {
		await page.goto(from)
		await expect(page, from).toHaveURL(at(to, baseURL))
	}
	expect(failed).toEqual([])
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
