import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { normalizePath, type Plugin } from 'vite'
import { frameworkChoices } from '../../src/docs/nav.ts'
import { buildSearch } from './search.ts'
import { referenceSources } from '../../src/docs/reference-sources.ts'
import { siteFiles } from './files.ts'
import { siteHtml } from './site-html.ts'
import { highlight, renderPage } from './html.ts'
import { readExampleVariants } from './variants.ts'
import { DOCS_ROOT, readDocs, readText } from './source.ts'

const INDEX = 'virtual:docs'
const SEARCH = 'virtual:docs-search/'
const PAGE = 'virtual:docs-page/'
const SOURCE = 'virtual:docs-source/'
const REFERENCE = 'virtual:reference-sources'
const referenceFiles = new Map<string, { path: string; file: string }>(
	Object.values(referenceSources)
		.flat()
		.map(
			({ path }) =>
				[
					`${REFERENCE}/${path}.js`,
					{ path, file: normalizePath(resolve(DOCS_ROOT, '../../../..', path)) },
				] as const,
		),
)

/**
 * The docs pages of the site. Markdown becomes HTML here, at build time, so
 * the browser carries no Markdown parser. `virtual:docs` lists the pages,
 * and `virtual:docs-page/<id>` is one page with its example components.
 * The site serves the files of `packages/vue/docs` at `docs/<file>`, the
 * Markdown of each page beside its address, and one HTML file for each address.
 */
export function docs(): Plugin {
	let search: ReturnType<typeof buildSearch> | undefined
	let base = '/'
	const sources = new Map<string, { path: string; lang: string }>()
	return {
		name: 'docs',
		configResolved(config) {
			base = config.base
		},
		resolveId(id) {
			if (
				id === INDEX ||
				id.startsWith(PAGE) ||
				id.startsWith(SEARCH) ||
				sources.has(id) ||
				id === REFERENCE ||
				referenceFiles.has(id)
			)
				return `\0${id}`
		},
		async load(id) {
			if (id === `\0${REFERENCE}`) {
				const entries = [...referenceFiles].map(
					([key, { path }]) => `${JSON.stringify(path)}: () => import(${JSON.stringify(key)})`,
				)
				return `const files = {${entries.join(',\n')}}; export const loadSource = path => files[path]()`
			}
			const listing = referenceFiles.get(id.slice(1))
			if (listing) {
				this.addWatchFile(listing.file)
				const html = await highlight(readText(listing.file), extname(listing.file).slice(1))
				return `export { default as text } from ${JSON.stringify(listing.file + '?raw')}; export const html = ${JSON.stringify(html)}`
			}
			const source = sources.get(id.slice(1))
			if (id.startsWith(`\0${SOURCE}`) && source) {
				this.addWatchFile(source.path)
				return `export default ${JSON.stringify(await highlight(readText(source.path).trim(), source.lang))}`
			}
			if (id.startsWith(`\0${SEARCH}`)) {
				search ??= buildSearch(readDocs().pages)
				return `export default ${JSON.stringify(search[id.slice(SEARCH.length + 1)] ?? [])}`
			}
			if (id === `\0${INDEX}`) {
				// Each page loads when it is asked for, with its examples.
				const groups = readDocs().groups.map((group) => {
					const pages = group.pages.map(({ id, title, description, topic }) => {
						const fields = JSON.stringify({ id, title, description, topic }).slice(1, -1)
						return `{ ${fields}, load: () => import(${JSON.stringify(PAGE + id)}) }`
					})
					return `{ title: ${JSON.stringify(group.title)}, pages: [${pages.join(', ')}] }`
				})
				const loaders = frameworkChoices.map(
					({ id }) => `${JSON.stringify(id)}: () => import(${JSON.stringify(SEARCH + id)})`,
				)
				return `export const groups = [\n${groups.join(',\n')}\n];
				const search = {${loaders.join(',')}};
				export async function loadSearch(id) {
					const [shared, framework] = await Promise.all([import('${SEARCH}shared'), search[id]()]);
					return [...shared.default, ...framework.default];
				}`
			}
			if (!id.startsWith(`\0${PAGE}`)) return
			const read = readDocs()
			const pageId = id.slice(PAGE.length + 1)
			const page = read.pages.find((item) => item.id === pageId)
			if (!page) throw new Error(`No docs page "${pageId}".`)
			const { segments, headings } = await renderPage(page)
			const imports = page.examples.map(
				(example, index) => `import Example${index} from ${JSON.stringify(example.path)}`,
			)
			const parts = segments.map((segment) => {
				if ('html' in segment) return JSON.stringify(segment)
				const index = page.examples.findIndex((example) => example.name === segment.example)
				const example = page.examples[index]
				const variants = readExampleVariants(segment.example).map(
					({ framework, file, lang, path }) => {
						const sourceId = `${SOURCE}${framework}/${segment.example}`
						sources.set(sourceId, { path, lang })
						return `${JSON.stringify(framework)}: {file: ${JSON.stringify(file)}, loadCode: () => import(${JSON.stringify(sourceId)}).then(m => m.default), load: () => import(${JSON.stringify(path)})}`
					},
				)
				return `{ example: { name: ${JSON.stringify(segment.example)}, file: ${JSON.stringify(example?.file)}, caption: ${JSON.stringify(example?.caption)}, code: ${JSON.stringify(segment.code)}, component: Example${index}, variants: {${variants.join(',')}} } }`
			})
			const meta = {
				id: page.id,
				title: page.title,
				description: page.description,
				frameworkMarkdown: page.frameworkMarkdown,
				headings,
			}
			return `${imports.join('\n')}\nexport default { ...${JSON.stringify(meta)}, segments: [\n${parts.join(',\n')}\n] }\n`
		},
		configureServer(server) {
			server.middlewares.use((request, response, next) => {
				const file = /^\/([\w./-]+\.(?:md|txt))$/.exec(request.url?.split(/[?#]/)[0] ?? '')?.[1]
				const text = file ? siteFiles(readDocs()).get(file) : undefined
				if (!file || text === undefined) return next()
				const type = file.endsWith('.md') ? 'text/markdown' : 'text/plain'
				response.setHeader('Content-Type', `${type}; charset=utf-8`)
				response.end(text)
			})
		},
		handleHotUpdate({ file, server }) {
			for (const [id, entry] of referenceFiles) {
				if (entry.file !== normalizePath(file)) continue
				const listing = server.moduleGraph.getModuleById(`\0${id}`)
				if (listing) {
					server.moduleGraph.invalidateModule(listing)
					server.ws.send({ type: 'full-reload' })
				}
				break
			}
			// The app root is watched, so a page or an example arrives here. It
			// changes the HTML and the code that the page modules hold.
			if (
				!/\/src\/docs\/(?:pages\/.*\.md|examples\/.*\.vue|framework-examples\/.*\.(?:ts|tsx|svelte)|nav\.ts)$/.test(
					file,
				)
			)
				return
			search = undefined
			for (const module of server.moduleGraph.idToModuleMap.values()) {
				if (
					module.id?.startsWith(`\0${PAGE}`) ||
					module.id?.startsWith(`\0${SEARCH}`) ||
					module.id === `\0${INDEX}`
				) {
					server.moduleGraph.invalidateModule(module)
				}
			}
			server.ws.send({ type: 'full-reload' })
			return []
		},
		generateBundle() {
			for (const [file, text] of siteFiles(readDocs())) {
				this.emitFile({ type: 'asset', fileName: file, source: text })
			}
		},
		writeBundle({ dir }) {
			if (!dir) return
			const template = readFileSync(join(dir, 'index.html'), 'utf8')
			for (const [file, html] of siteHtml(template, readDocs(), base)) {
				const path = join(dir, file)
				mkdirSync(dirname(path), { recursive: true })
				writeFileSync(path, html)
			}
		},
	}
}
