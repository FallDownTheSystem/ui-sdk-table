// @vitest-environment node
// The docs are files on disk, so the test reads them in node.
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vite-plus/test'
import {
	addressOf,
	markdownAddress,
	redirectAddresses,
	relativeAddress,
	siteAddresses,
} from '../../src/address.ts'
import {
	behaviorTopics,
	commonReferences,
	frameworkChoices,
	movedPages,
} from '../../src/docs/nav.ts'
import { docsFolder, installedDocs, packageFiles, pageMarkdown, siteFiles } from './files.ts'
import { renderPage } from './html.ts'
import { siteHtml } from './site-html.ts'
import { members, MEMBERS } from './reference.ts'
import { exampleNames, readDocs, readText, slug } from './source.ts'
import { readExampleVariants } from './variants.ts'

const docs = readDocs()
const files = packageFiles(docs)
const installed = installedDocs(docs)
const site = siteFiles(docs)

describe('the docs of the package', () => {
	test('reads CRLF pages, examples and document headers as LF text', () => {
		const root = mkdtempSync(join(tmpdir(), 'docs-crlf-'))
		try {
			mkdirSync(join(root, 'pages'))
			mkdirSync(join(root, 'examples'))
			const page = '# Title\n\nDescription.\n\n<Example name="demo" caption="Try it." />\n'
			for (const { id } of docs.pages) {
				writeFileSync(join(root, 'pages', `${id}.md`), page.replaceAll('\n', '\r\n'))
			}
			writeFileSync(join(root, 'examples/demo.vue'), '<template>\r\n</template>\r\n')
			for (const file of ['llms.md', 'readme.md']) writeFileSync(join(root, file), 'a\r\nb\r\n')
			const result = readDocs(root)
			expect(result.pages[0]).toMatchObject({
				title: 'Title',
				description: 'Description.',
				source: page,
				examples: [{ code: '<template>\n</template>' }],
			})
			expect([result.llms, result.readme]).toEqual(['a\nb', 'a\nb'])
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})

	for (const [adapter, expected] of installed) {
		test(`${adapter} ships a current, self-contained agent guide`, () => {
			const folder = docsFolder(adapter)
			const manifest: { files: string[] } = JSON.parse(readText(new URL('../package.json', folder)))
			expect(manifest.files).toContain('docs')
			const written = new Map(
				readdirSync(folder).map((file) => [file, readText(new URL(file, folder))]),
			)
			const names = new Set([...written.keys(), ...expected.keys()])
			const stale = [...names].filter((name) => written.get(name) !== expected.get(name))
			expect(stale, `packages/${adapter}/docs is stale: run pnpm docs:write`).toEqual([])
			const guide = adapter === 'web' ? 'web-components' : adapter
			expect(written.get('llms.txt')).toContain(`](./${guide}.md)`)
			expect(written.get('llms.txt')).toContain('](./examples.md)')
		})

		test(`${adapter} links its native API and shared types offline`, () => {
			const guide = adapter === 'web' ? 'web-components' : adapter
			const api = `api-${guide}.md`
			const index = expected.get('llms.txt') ?? ''
			expect(index).toContain(`](./${api})`)
			expect(expected.get(`${guide}.md`)).toContain(`](./${api})`)
			expect(expected.get(api)).toContain(`ui-sdk-table-${adapter}`)
			for (const reference of commonReferences) {
				expect(expected.has(`${reference}.md`)).toBe(true)
				expect(index).toContain(`](./${reference}.md)`)
			}
		})

		test(`${adapter} indexes every example and ships its native source`, () => {
			expect(brokenLinks(expected, markdownHeadings(expected))).toEqual([])
			const framework = adapter === 'web' ? 'web-components' : adapter
			const index = expected.get('examples.md') ?? ''
			for (const name of exampleNames()) {
				// An example written only in Vue ships in the Vue docs alone.
				if (framework !== 'vue' && readExampleVariants(name).length === 0) continue
				const [topic, label] = name.split('/')
				const inGuide = expected.has(`${topic}.md`)
				const filename = inGuide ? `${topic}.md` : `examples-${topic}.md`
				const anchor = inGuide ? '' : `#${label}`
				expect(index).toContain(`[${name}](./${filename}${anchor})`)
				const source = expected.get(filename) ?? ''
				const variant =
					framework === 'vue'
						? {
								lang: 'vue',
								file: `${label}.vue`,
								code: readText(
									new URL(`../../src/docs/examples/${name}.vue`, import.meta.url),
								).trim(),
							}
						: readExampleVariants(name).find((v) => v.framework === framework)
				if (!variant) throw new Error(`Missing ${framework} example: ${name}`)
				expect(source).toContain(
					`\`\`\`${variant.lang} title="${variant.file}"\n${variant.code}\n\`\`\``,
				)
			}
		})
	}

	test('Open as Markdown and installed architecture guides include only the native example', () => {
		const guide = 'table-components'
		const page = docs.pages.find((page) => page.id === guide)
		if (!page) throw new Error(`No ${guide} page`)
		for (const { id, adapter } of frameworkChoices) {
			const local = installed.get(adapter)
			expect(local?.get('llms.txt')).toContain(`](./${guide}.md)`)
			for (const markdown of [local?.get(`${guide}.md`), site.get(markdownAddress(page, id))]) {
				expect(markdown).toContain(`ui-sdk-table-${adapter}`)
				expect(markdown?.match(/^```\w+ title="parts\./gm)).toHaveLength(1)
				expect(markdown).not.toContain('<!-- framework:')
				expect(markdown?.includes('title="parts.vue"')).toBe(id === 'vue')
			}
		}
	})

	const referencePages = docs.pages.filter(({ source }) => source.includes('<AdapterReference />'))
	test('shared guides use an adapter reference instead of a hard-coded Vue footer', () => {
		expect(referencePages.length).toBeGreaterThanOrEqual(17)
		expect(referencePages.map(({ id }) => id)).toContain('excel-formulas')
		expect(
			docs.pages.filter(({ source }) => source.includes('For Vue props, events and slots,')),
		).toEqual([])
		expect(brokenLinks(site, markdownHeadings(site))).toEqual([])
	})
	for (const page of referencePages) {
		test(`${page.id}: Names and Open as Markdown follow each framework`, async () => {
			const { segments } = await renderPage(page)
			for (const { id, adapter, name } of frameworkChoices) {
				const footer = segments
					.filter((s) => 'html' in s && s.framework === id)
					.map((s) => ('html' in s ? s.html : ''))
					.join('')
				const api = { id: `api-${id}`, frameworkMarkdown: false }
				expect(footer).toContain(
					`href="${relativeAddress(addressOf(page.id), addressOf(api.id))}">${name} API reference</a>`,
				)
				for (const [text, link] of [
					[
						site.get(markdownAddress(page, id)),
						relativeAddress(markdownAddress(page, id), markdownAddress(api)),
					],
					[installed.get(adapter)?.get(`${page.id}.md`), `./${api.id}.md`],
				]) {
					expect(text).toContain(`[${name} API reference](${link})`)
					expect(text).not.toContain('<AdapterReference')
					// An example written only in Vue stays out of the other frameworks' Markdown.
					const shown = page.examples.flatMap((example) => {
						if (id === 'vue') return [{ file: example.file, code: example.code }]
						const variants = readExampleVariants(example.name)
						if (variants.length === 0) return []
						const native = variants.find((v) => v.framework === id)
						if (!native) throw new Error(`No ${name} example: ${example.name}`)
						return [native]
					})
					const left = page.examples.filter(
						(example) => id !== 'vue' && readExampleVariants(example.name).length === 0,
					)
					for (const { file, code } of shown) {
						expect(text).toContain(`title="${file}"\n${code}\n\`\`\``)
					}
					for (const { file } of left) expect(text).not.toContain(`title="${file}"`)
				}
			}
		})
	}

	test('Markdown omits prose for other frameworks without dropping shared paragraphs', () => {
		const page = {
			id: 'test',
			frameworkMarkdown: true,
			title: '',
			description: '',
			group: '',
			examples: [],
		}
		const source =
			'Shared.\n\n<!-- framework:react -->\nReact only.\n<!-- /framework -->\n\n<!-- framework:vue -->\nVue only.\n<!-- /framework -->\n\nEnd.'
		expect(pageMarkdown({ ...page, source })).toBe('Shared.\n\nVue only.\n\nEnd.\n')
		expect(pageMarkdown({ ...page, source }, 'react')).toBe('Shared.\n\nReact only.\n\nEnd.\n')
	})

	test('installation uses the default release of each framework package', () => {
		const install = files.get('installation.md') ?? ''
		for (const framework of ['react', 'vue', 'svelte', 'solid', 'web']) {
			expect(install).toContain(`\`ui-sdk-table-${framework}\``)
		}
		expect(files.get('introduction.md')).not.toMatch(/pinned to|from GitHub/i)
	})

	test('a page shows the code of each example inline, with its file name and caption', () => {
		const page = files.get('first-table.md') ?? ''
		expect(page).not.toContain('<Example')
		expect(page).toContain('```vue title="people.vue"\n<script setup lang="ts">')
		expect(page).toContain('Press Score to sort by it.')
	})

	test('llms.txt holds the pages of Get started whole and lists every page', () => {
		const llms = files.get('llms.txt') ?? ''
		expect(llms).toContain('### Put a table on a page')
		for (const page of docs.pages) expect(llms).toContain(`- [${page.title}](./${page.id}.md): `)
	})
})

/** The links of the files that go to no page, or to no heading of a page. */
function brokenLinks(texts: Map<string, string>, headings: Map<string, Set<string>>): string[] {
	const broken: string[] = []
	for (const [file, text] of texts) {
		for (const [link, relative = '', anchor] of text.matchAll(
			/\]\((\.{1,2}\/[^)#?]+)(?:\?[^)#]*)?(?:#([^)]+))?\)/g,
		)) {
			// A link of a file in a folder of the site, `../reference/vue.md`, from the folder of its file.
			const target = new URL(relative, `file:///${file}`).pathname.slice(1)
			// A link to a page of the site without Markdown, `../sink?only=style`, goes to an address.
			if (!target.endsWith('.md') && !texts.has(target)) {
				if (!siteAddresses().some(({ address }) => address === target))
					broken.push(`${file}: ${link}`)
				continue
			}
			const page = target.replace(/\.md$/, '')
			if (!texts.has(target) || (anchor && !headings.get(page)?.has(anchor))) {
				broken.push(`${file}: ${link}`)
			}
		}
	}
	return broken
}

function markdownHeadings(texts: Map<string, string>) {
	return new Map(
		[...texts].map(([filename, markdown]) => [
			filename.replace(/\.md$/, ''),
			new Set([...markdown.matchAll(/^#{2,6} (.+)$/gm)].map(([, text = '']) => slug(text))),
		]),
	)
}

describe('the files of the site', () => {
	const template = [
		'<!doctype html>',
		'<html lang="en">',
		'\t<head>',
		'\t\t<meta name="description" content="Tables." />',
		'\t\t<link rel="icon" href="./favicon.svg" />',
		'\t\t<title>UI SDK Table</title>',
		'\t\t<script type="module" crossorigin src="./assets/index.js"></script>',
		'\t</head>',
		'\t<body><div id="app"></div></body>',
		'</html>',
	].join('\n')
	const html = siteHtml(template, docs, './')

	test('every address has an HTML file at x.html and at x/index.html, and a path of the package docs one that opens the address', () => {
		const names = [
			'index.html',
			...siteAddresses()
				.filter(({ address }) => address !== '')
				.flatMap(({ address }) => [`${address}.html`, `${address}/index.html`]),
			...redirectAddresses().map(({ address }) => `${address}.html`),
			...['docs/frameworks', 'docs/reference'].map((folder) => `${folder}/index.html`),
		]
		expect(names.filter((name) => !html.has(name))).toEqual([])
		expect(html.get('docs/guides/styling/index.html')).toContain(
			'<meta name="site-root" content="../../../" />',
		)
		expect(html.get('docs/styling.html')).toContain('<title>Styling · ui-sdk-table</title>')
		expect(html.get('docs/styling.html')).toContain('<meta name="site-root" content="../" />')
	})

	test('a file finds the assets and the root of the site from its own folder', () => {
		const styling = html.get('docs/guides/styling.html') ?? ''
		expect(styling).toContain('src="../../assets/index.js"')
		expect(styling).toContain('href="../../favicon.svg"')
		expect(styling).toContain('<meta name="site-root" content="../../" />')
		expect(styling).toContain('<title>Styling · ui-sdk-table</title>')
		expect(styling).toContain(
			'<link rel="alternate" type="text/markdown" href="../../docs/guides/styling.md" />',
		)
		expect(styling).not.toContain('content="Tables."')
		expect(html.get('docs/guides/index.html')).toContain(
			'<meta name="site-root" content="../../" />',
		)
		expect(html.get('docs.html')).toContain('<meta name="site-root" content="./" />')
		expect(html.get('docs/index.html')).toContain('src="../assets/index.js"')
		expect(html.get('index.html')).toContain('<title>UI SDK Table</title>')
		expect(html.get('test/sheet.html')).toContain('<title>Sheet · ui-sdk-table</title>')
		expect(html.get('sink.html')).toContain('<meta name="site-root" content="./" />')
	})

	test('with an absolute base, the assets keep their links and the root is the base', () => {
		const absolute = siteHtml(template.replaceAll('./', '/ui-sdk-table/'), docs, '/ui-sdk-table/')
		const styling = absolute.get('docs/guides/styling.html') ?? ''
		expect(styling).toContain('src="/ui-sdk-table/assets/index.js"')
		expect(styling).toContain('<meta name="site-root" content="/ui-sdk-table/" />')
	})

	test('the Markdown of each page stands beside its address, and the docs of the package stay', () => {
		const missing = docs.pages.flatMap((page) => [
			...[`docs/${page.id}.md`, markdownAddress(page)].filter((path) => !site.has(path)),
			...(page.frameworkMarkdown ? frameworkChoices : [])
				.map(({ id }) => markdownAddress(page, id))
				.filter((path) => !site.has(path)),
		])
		expect(missing).toEqual([])
		const titles = docs.pages.filter(
			(page) => site.get(markdownAddress(page))?.split('\n')[0] !== `# ${page.title}`,
		)
		expect(titles.map(({ id }) => id)).toEqual([])
		expect(site.get('docs.md')).toContain('](./docs/installation.md)')
		// The Markdown beside `docs/installation` is the file of the package at that path.
		expect(site.get('docs/installation.md')).toBe(files.get('installation.md'))
	})
})

describe('the links to the site', () => {
	// A link to the domain, in Markdown and in HTML. A page may still name a file of the site in code.
	const domain = /(?:\]\(|href=")https?:\/\/ui-sdk-table\.fdts\.dev/
	const sinkLinks = docs.pages.filter((page) => page.source.includes('](../sink?only='))
	// A page that differs by framework, which the site and each package hold once for each framework.
	const framework = sinkLinks.find((page) => page.frameworkMarkdown) ?? { id: '' }

	test('no page links the domain of the site, and a link to a page of the site names an address', () => {
		expect(docs.pages.filter((page) => domain.test(page.source)).map(({ id }) => id)).toEqual([])
		const addresses = new Set(siteAddresses().map(({ address }) => address))
		const wrong = docs.pages.flatMap((page) =>
			[...page.source.matchAll(/\]\(\.\.\/([^)?#]*)/g)]
				.map((match) => match[1] ?? '')
				.filter((address) => !addresses.has(address))
				.map((address) => `${page.id}: ../${address}`),
		)
		expect(wrong).toEqual([])
		expect(sinkLinks.length).toBeGreaterThan(20)
	})

	test('the site links its own pages relative to the page, so the links work under any root', async () => {
		// The docs of the package are the same files on the site and in a package, where only the domain reaches the site.
		const packaged = new Set([...files.keys()].map((file) => `docs/${file}`))
		expect(
			[...site].filter(([path, text]) => !packaged.has(path) && domain.test(text)).map(([p]) => p),
		).toEqual([])
		expect(site.get('docs/guides/styling.md')).toContain('](../../sink?only=style)')
		expect(site.get(`docs/${framework.id}.react.md`)).toContain('](../sink?only=')
		const wrong: string[] = []
		for (const page of sinkLinks) {
			const { segments } = await renderPage(page)
			const html = segments.map((segment) => ('html' in segment ? segment.html : '')).join('')
			const relative = `href="${relativeAddress(addressOf(page.id), 'sink')}?only=`
			if (domain.test(html) || !html.includes(relative)) wrong.push(page.id)
		}
		expect(wrong).toEqual([])
	})

	test('the docs of a package link a page of the site by its domain', () => {
		expect(files.get('styling.md')).toContain('](https://ui-sdk-table.fdts.dev/sink?only=style)')
		expect(installed.get('react')?.get(`${framework.id}.md`)).toContain(
			'](https://ui-sdk-table.fdts.dev/sink?only=',
		)
	})
})

describe('the links of the docs', () => {
	const headings = markdownHeadings(files)

	test('every link between pages goes to a page and a heading that exist', () => {
		expect(brokenLinks(files, headings)).toEqual([])
	})

	test('a moved page opens a page and a heading that exist', () => {
		const links = Object.entries(movedPages).map(([from, to]) => {
			const [page, heading] = to.split('#')
			return `[${from}](./${page}.md${heading ? `#${heading}` : ''})`
		})
		expect(brokenLinks(new Map([...files, ['moved.md', links.join(' ')]]), headings)).toEqual([])
		for (const from of Object.keys(movedPages)) expect(files.has(`${from}.md`)).toBe(false)
	})

	test('a link to a missing page or heading is found', () => {
		const texts = new Map([
			['a.md', '[B](./b.md) [Gone](./gone.md) [Head](./b.md#there) [Nowhere](./b.md#nowhere)'],
			['b.md', '## There'],
		])
		expect(brokenLinks(texts, new Map([['b', new Set(['there'])]]))).toEqual([
			'a.md: ](./gone.md)',
			'a.md: ](./b.md#nowhere)',
		])
	})
})

describe('the examples', () => {
	test('a behavior page opens with an example in every framework', () => {
		const behaviors = behaviorTopics.flatMap((topic) => topic.pages as readonly string[])
		const missing = docs.pages
			.filter((page) => behaviors.includes(page.id))
			.flatMap((page) => {
				const hero = page.examples[0]
				if (!hero) return [`${page.id}: no example`]
				const have = readExampleVariants(hero.name).map((variant) => variant.framework)
				return have.length === 4
					? []
					: [`${page.id}: ${hero.name} has ${have.join(', ') || 'Vue only'}`]
			})
		expect(missing).toEqual([])
	})

	test('an example has a variant in every framework or in Vue alone', () => {
		const partial = exampleNames().filter((name) => {
			const count = readExampleVariants(name).length
			return count > 0 && count < 4
		})
		expect(partial).toEqual([])
	})

	// A renderer of its own also reads the plan of the core from `ui-sdk-table-core`.
	const allowed =
		/^(?:ui-sdk-table-vue(?:\/(?:export|formulas))?|ui-sdk-table-core|@ui-sdk\/vue(?:\/[\w-]+)?|vue)$/

	for (const example of docs.pages.flatMap((page) => page.examples)) {
		test(`${example.name} imports only what an app has`, () => {
			const from = [...example.code.matchAll(/from '([^']+)'/g)].map(([, name = '']) => name)
			for (const name of from) expect(name, `${example.name} imports ${name}`).toMatch(allowed)
		})
	}

	test('a page as HTML holds its headings with ids and links that the site opens', async () => {
		const page = docs.pages.find((item) => item.id === 'first-table')
		if (!page) throw new Error('No page first-table.')
		const { segments, headings } = await renderPage(page)
		expect(headings.map((heading) => heading.id)).toContain('add-looks')
		const html = segments.map((segment) => ('html' in segment ? segment.html : '')).join('')
		expect(html).toContain('href="./installation"')
		expect(segments.filter((segment) => 'example' in segment)).toHaveLength(page.examples.length)
	})
})

describe('the reference', () => {
	const pages = new URL('../../src/docs/pages/', import.meta.url)
	const named = readdirSync(pages)
		.filter((file) => file.endsWith('.md'))
		.flatMap((file) =>
			[...readText(new URL(file, pages)).matchAll(MEMBERS)].map(([, name = '']) => name),
		)

	test('names every prop, event, slot, method, view field and column key', () => {
		for (const type of [
			'TableProps',
			'TableEmits',
			'TableSlots',
			'TableController',
			'TableView',
			'ColumnDef',
		]) {
			expect(named, `no page of the reference lists ${type}`).toContain(type)
		}
	})

	test('every member that a page lists has words from the source', () => {
		const silent = named.flatMap((type) =>
			members(type)
				.filter((member) => !member.doc)
				.map((member) => `${type}.${member.name}`),
		)
		// Write a comment on each member in the source of the package.
		expect(silent).toEqual([])
	})

	test('a page that names a type the package does not export fails with the valid names', () => {
		expect(() => members('TableOptionz')).toThrow(
			/exports no type "TableOptionz"\. Its types are: .*TableProps/,
		)
	})
})

describe('the skill', () => {
	const folder = fileURLToPath(new URL('../../../../skills/ui-sdk-table/', import.meta.url))
	const texts = new Map(
		['SKILL.md', ...readdirSync(`${folder}references`).map((file) => `references/${file}`)].map(
			(file) => [file, readText(join(folder, file))],
		),
	)
	const headings = markdownHeadings(installed.get('vue') ?? new Map())

	test('has the name of its folder', () => {
		expect(texts.get('SKILL.md')).toMatch(/^---\nname: ui-sdk-table\ndescription: .+\n---\n/)
	})

	test('routes each framework to a shipped adapter with an opt-in reference entry', () => {
		const skill = texts.get('SKILL.md') ?? ''
		for (const adapter of ['react', 'vue', 'svelte', 'solid', 'web']) {
			const manifest: { name: string; exports: Record<string, unknown> } = JSON.parse(
				readText(new URL('../package.json', docsFolder(adapter))),
			)
			expect(skill).toContain(`\`${manifest.name}\``)
			expect(manifest.exports).toHaveProperty(['./reference'])
		}
	})

	test('every page of the docs that it names exists, with its heading', () => {
		const missing: string[] = []
		for (const [file, text] of texts) {
			for (const [name, id = '', anchor] of text.matchAll(/\bdocs\/([\w-]+)\.md(?:#([\w-]+))?/g)) {
				if (!headings.has(id) || (anchor && !headings.get(id)?.has(anchor))) {
					missing.push(`${file}: ${name}`)
				}
			}
		}
		expect(missing).toEqual([])
	})

	test('every reference file that it links exists', () => {
		const missing: string[] = []
		for (const [file, text] of texts) {
			for (const [, target = ''] of text.matchAll(
				/\]\(((?:references\/)?[\w-]+\.md)(?:#[\w-]+)?\)/g,
			)) {
				const path = file === 'SKILL.md' ? target : `references/${target}`
				if (!texts.has(path)) missing.push(`${file}: ${target}`)
			}
		}
		expect(missing).toEqual([])
	})
})
