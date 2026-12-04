import MarkdownIt from 'markdown-it'
import {
	folderAddresses,
	markdownAddress,
	redirectAddresses,
	siteAddresses,
	tabTitle,
	titleOf,
} from '../../src/address.ts'
import type { Docs } from './source.ts'

const { escapeHtml } = new MarkdownIt().utils

/**
 * One HTML file for each address of the site, so a static host such as
 * GitHub Pages serves a page at its address and a reload works: `x.html` for
 * the address `x`, and also `x/index.html`, which a host serves for `x/` and
 * for the folder of other addresses (the app then shows the address `x`).
 * A path that opens another address (`redirectAddresses`) gets the same file,
 * and the app moves to the address. Each file is the `index.html` of the
 * build with the title of its page, and with the way back to the root of the
 * site in `<meta name="site-root">`: with a relative base (`--base ./`) the
 * same build works at the root of a domain and in a folder of GitHub Pages,
 * so the links of the assets go up as many folders as the file is deep.
 */
export function siteHtml(template: string, docs: Docs, base: string): Map<string, string> {
	const relative = !base.startsWith('/')
	const pages = new Map(docs.pages.map((page) => [page.id, page]))
	const folders = folderAddresses()
	const addresses = new Set(siteAddresses().map(({ address }) => address))
	const files = new Map<string, string>()
	for (const { address, id } of [...siteAddresses(), ...redirectAddresses()]) {
		const names = address === '' ? ['index.html'] : [`${address}.html`]
		if (address !== '' && (addresses.has(address) || folders.has(address)))
			names.push(`${address}/index.html`)
		for (const name of names) {
			const depth = name.split('/').length - 1
			const root = relative ? '../'.repeat(depth) || './' : base
			let html = relative ? template.replace(/(\s(?:src|href)=")\.\//g, `$1${root}`) : template
			const head = [`<meta name="site-root" content="${root}" />`]
			const page = pages.get(id)
			// The landing page keeps the title of `index.html`, the name of the site.
			if (id !== 'home')
				html = html.replace(
					/<title>[^<]*<\/title>/,
					`<title>${escapeHtml(tabTitle(id, page?.title ?? titleOf(id)))}</title>`,
				)
			if (page) {
				html = html.replace(
					/(<meta\s+name="description"\s+content=")[^"]*(")/,
					`$1${escapeHtml(page.description)}$2`,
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
