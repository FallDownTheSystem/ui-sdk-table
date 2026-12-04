import { markdownAddress, redirectAddresses, siteAddresses, testPages } from '../../src/address.ts'
import type { Docs } from './source.ts'

const escape = (text: string) =>
	text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')

/**
 * One HTML file for each address of the site, so a static host such as
 * GitHub Pages serves a page at its address and a reload works: `x.html` for
 * the address `x`, and also `x/index.html` when `x` is the folder of other
 * addresses, because hosts differ in which one they serve for `x`. Each file
 * is the `index.html` of the build with the title of its page, and with the
 * way back to the root of the site in `<meta name="site-root">`: with a
 * relative base (`--base ./`) the same build works at the root of a domain
 * and in a folder of GitHub Pages, so the links of the assets go up as many
 * folders as the file is deep.
 */
export function siteHtml(template: string, docs: Docs, base: string): Map<string, string> {
	const relative = !base.startsWith('/')
	const pages = new Map(docs.pages.map((page) => [page.id, page]))
	const all = [
		...siteAddresses().map(({ address, id }) => ({ address, id })),
		...redirectAddresses().map(({ address, to }) => ({
			address,
			id: siteAddresses().find((item) => item.address === to)?.id ?? 'home',
		})),
	]
	const folders = new Set(
		all.flatMap(({ address }) =>
			address
				.split('/')
				.slice(0, -1)
				.map((_, index, parts) => parts.slice(0, index + 1).join('/')),
		),
	)
	const files = new Map<string, string>()
	for (const { address, id } of all) {
		const names = address === '' ? ['index.html'] : [`${address}.html`]
		if (folders.has(address)) names.push(`${address}/index.html`)
		for (const name of names) {
			const depth = name.split('/').length - 1
			const root = relative ? '../'.repeat(depth) || './' : base
			let html = relative ? template.replace(/(\s(?:src|href)=")\.\//g, `$1${root}`) : template
			const head = [`<meta name="site-root" content="${root}" />`]
			const page = pages.get(id)
			const title = page?.title ?? (id === 'sink' ? 'Sink' : testPages[id]?.title)
			if (title)
				html = html.replace(
					/<title>[^<]*<\/title>/,
					`<title>${escape(title)} · ui-sdk-table</title>`,
				)
			if (page) {
				html = html.replace(
					/(<meta\s+name="description"\s+content=")[^"]*(")/,
					`$1${escape(page.description)}$2`,
				)
				head.push(
					`<link rel="alternate" type="text/markdown" href="${root}${markdownAddress(page)}" />`,
				)
			}
			files.set(name, html.replace('</head>', `\t${head.join('\n\t\t')}\n\t</head>`))
		}
	}
	return files
}
