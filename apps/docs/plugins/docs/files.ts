import {
	architectureGuide,
	commonReferences,
	frameworkChoices,
	markdownFilename,
	type FrameworkId,
} from '../../src/docs/nav.ts'
import { markdownAddress, relativeAddress } from '../../src/address.ts'
import { splitFrameworkProse } from './framework-prose.ts'
import {
	MARKER,
	rewritePageLinks,
	rewriteSiteLinks,
	SITE_URL,
	type DocPage,
	type Docs,
} from './source.ts'
import { readExampleVariants } from './variants.ts'

export function docsFolder(adapter: string): URL {
	return new URL(`../../../../packages/${adapter}/docs/`, import.meta.url)
}

/** The line of `readme.md` that the list of the pages replaces. */
const PAGES = '<!-- pages -->'

/** A page as Markdown for a reader without the site: each example marker gives the code of the example and its caption. */
export function pageMarkdown(page: DocPage, framework: FrameworkId = 'vue'): string {
	const source = splitFrameworkProse(page.source)
		.filter((section) => !section.framework || section.framework === framework)
		.map((section) => section.text.trim())
		.join('\n\n')
	const text = source.replace(MARKER, (_, name: string, caption: string) => {
		const variants = readExampleVariants(name)
		// An example written only in Vue is left out of the other frameworks' Markdown: its prose holds the code that matters.
		if (framework !== 'vue' && variants.length === 0) return ''
		const example =
			framework === 'vue'
				? page.examples.find((item) => item.name === name)
				: variants.find((variant) => variant.framework === framework)
		if (!example) throw new Error(`pages/${page.id}.md has no ${framework} example "${name}".`)
		const lang = 'lang' in example ? example.lang : 'vue'
		return `\`\`\`${lang} title="${example.file}"\n${example.code}\n\`\`\`\n\n${caption}`
	})
	return `${text.trim()}\n`
}

/** The headings of a page one level lower, so that the page stands under a heading of `llms.txt`. Code blocks keep their lines. */
function demote(markdown: string): string {
	let fence = false
	return markdown
		.split('\n')
		.map((line) => {
			if (line.startsWith('```')) fence = !fence
			return !fence && /^#{1,5} /.test(line) ? `#${line}` : line
		})
		.join('\n')
}

const listItem = (page: DocPage) => `- [${page.title}](./${page.id}.md): ${page.description}`

function list(docs: Docs, level: string): string {
	return docs.groups
		.map((group) => `${level} ${group.title}\n\n${group.pages.map(listItem).join('\n')}`)
		.join('\n\n')
}

/** A link to a page of the site, as a file outside the site has it: with the domain. */
const outside = (text: string) => rewriteSiteLinks(text, (address) => `${SITE_URL}${address}`)

/**
 * The site serves these Markdown files directly; the Vue package includes
 * them too, so a link to a page of the site has the domain, which a package
 * reaches from anywhere.
 */
export function packageFiles(docs: Docs, read = markdownOnce()): Map<string, string> {
	const markdown = (page: DocPage) => outside(read(page))
	const files = new Map<string, string>()
	for (const page of docs.pages) files.set(`${page.id}.md`, markdown(page))

	const inline = docs.groups
		.filter((group) => group.inline)
		.flatMap((group) => group.pages)
		.map((page) => demote(markdown(page)).trim())
	files.set(
		'llms.txt',
		[docs.llms, ...inline, `## Every page\n\n${list(docs, '###')}`].join('\n\n') + '\n',
	)
	if (!docs.readme.includes(PAGES))
		throw new Error(`readme.md holds the line ${PAGES} where the list of the pages goes.`)
	files.set('README.md', `${docs.readme.replace(PAGES, list(docs, '##'))}\n`)
	return files
}

/**
 * The Markdown files of the site, by their path in the site. `docs/<file>` is
 * the docs of the package, which `llms.txt` and the installed docs link to.
 * Beside the address of each page stands its Markdown (`docs/guides/styling.md`),
 * one file for each framework where the page differs by framework, with
 * links to the Markdown beside the other pages.
 */
export function siteFiles(docs: Docs): Map<string, string> {
	const markdown = markdownOnce()
	const flat = packageFiles(docs, markdown)
	const pages = new Map(docs.pages.map((page) => [page.id, page]))
	const guides = docs.pages.filter((page) => page.frameworkMarkdown)
	for (const { id: framework } of frameworkChoices) {
		if (framework === 'vue') continue
		for (const page of guides) {
			const text = rewritePageLinks(markdown(page, framework), (id) => {
				const target = pages.get(id)
				return target?.frameworkMarkdown ? `./${markdownFilename(target, framework)}` : undefined
			})
			flat.set(markdownFilename(page, framework), text)
		}
	}
	const files = new Map([...flat].map(([file, text]) => [`docs/${file}`, text]))
	for (const page of docs.pages) {
		const frameworks = page.frameworkMarkdown
			? frameworkChoices.map(({ id }) => id)
			: ['vue' as const]
		for (const framework of frameworks) {
			const path = markdownAddress(page, framework)
			// The Get started pages and the pages at the path of a group (`docs/guides.md`) have
			// the path of a file of the package already: the same page, which keeps its links.
			if (files.has(path)) continue
			const text = rewriteSiteLinks(markdown(page, framework), (address) =>
				relativeAddress(path, address),
			)
			files.set(
				path,
				rewritePageLinks(text, (id) => {
					const target = pages.get(id)
					return target && relativeAddress(path, markdownAddress(target, framework))
				}),
			)
		}
	}
	return files
}

/** `pageMarkdown` that reads the examples of a page once for each framework, however often a caller asks. */
function markdownOnce(): (page: DocPage, framework?: FrameworkId) => string {
	const texts = new Map<string, string>()
	return (page, framework = 'vue') => {
		const key = `${page.id} ${framework}`
		const known = texts.get(key)
		if (known !== undefined) return known
		const text = pageMarkdown(page, framework)
		texts.set(key, text)
		return text
	}
}

function exampleTopics(docs: Docs) {
	// A guide may reuse another topic's example. Keep one canonical link per source file.
	return docs.pages.flatMap((page) => {
		const examples = page.examples
			.filter(({ name }) => name.startsWith(`${page.id}/`))
			.map(({ name }) => ({
				name,
				label: name.slice(page.id.length + 1),
				variants: readExampleVariants(name),
			}))
		return examples.length ? [{ page, examples }] : []
	})
}

function addExamples(
	files: Map<string, string>,
	topics: ReturnType<typeof exampleTopics>,
	framework: (typeof frameworkChoices)[number]['id'],
	title: string,
) {
	const index = [`# ${title} examples`]
	if (framework !== 'vue') {
		index.push(
			`Start with the [${title} parts](./${framework}.md). Each link opens a complete example source file. Examples that import the adapter's \`/reference\` entry demonstrate the opt-in complete table. Install any packages the file imports directly, including \`@ui-sdk-table/core\` if present.`,
		)
	}
	if (framework === 'web-components') {
		const firstTable = files.has('first-table.md')
			? 'first-table.md'
			: 'examples-first-table.md#people'
		index.push(
			`Use a TypeScript bundler for these modules. Save the [first table](./${firstTable}) as \`people.ts\`. Put an element with \`id="people"\` on the page, then call the module’s default export with that element:`,
			"```ts\nimport mount from './people'\n\nconst host = document.getElementById('people')\nif (host) mount(host)\n```",
			'If an example returns a cleanup function, call it before you remove the host. For a standalone HTML page without npm imports, follow the [Web Components guide](./web-components.md).',
		)
	}
	for (const topic of topics) {
		const { page } = topic
		// Another framework lists the examples that it has a variant of.
		const examples =
			framework === 'vue'
				? topic.examples
				: topic.examples.filter(({ variants }) => variants.length > 0)
		if (examples.length === 0) continue
		const inGuide = framework === 'vue' || page.frameworkMarkdown
		const filename = inGuide ? `${page.id}.md` : `examples-${page.id}.md`
		const links: string[] = []
		const sections = [`# ${title}: ${page.title}`, '[All examples and setup](./examples.md)']
		for (const { name, label, variants } of examples) {
			const target = inGuide ? filename : `${filename}#${label}`
			links.push(`- [${name}](./${target})`)
			if (inGuide) continue
			const variant = variants.find((v) => v.framework === framework)
			if (!variant) throw new Error(`Missing ${title} example: ${name}`)
			sections.push(
				`## ${label}`,
				`\`\`\`${variant.lang} title="${variant.file}"\n${variant.code}\n\`\`\``,
			)
		}
		index.push(`## ${page.title}\n\n${links.join('\n')}`)
		if (!inGuide) files.set(filename, `${sections.join('\n\n')}\n`)
	}
	files.set('examples.md', `${index.join('\n\n')}\n`)
}

export function installedDocs(docs: Docs): Map<string, Map<string, string>> {
	const markdown = markdownOnce()
	const allPages = packageFiles(docs, markdown)
	const topics = exampleTopics(docs)
	const guides = new Map(
		docs.pages.filter((page) => page.frameworkMarkdown).map((page) => [`${page.id}.md`, page]),
	)
	addExamples(allPages, topics, 'vue', 'Vue')
	allPages.set(
		'llms.txt',
		`${allPages.get('llms.txt') ?? ''}\n[Vue examples by topic](./examples.md)\n`,
	)
	const packages = new Map([['vue', allPages]])
	for (const { adapter, id } of frameworkChoices) {
		if (adapter === 'vue') continue
		const page = docs.pages.find((item) => item.id === id)
		if (!page) throw new Error(`Missing ${adapter} guide: ${id}.md`)
		const local = [
			id,
			`api-${id}`,
			'installation',
			'skills',
			'versioning',
			'reference-implementation',
			...commonReferences,
		].map((slug) => `${slug}.md`)
		const filenames = new Set([...local, ...guides.keys()])
		const files = new Map<string, string>()
		for (const filename of filenames) {
			const guide = guides.get(filename)
			const text = guide ? markdown(guide, id) : allPages.get(filename)
			if (!text) throw new Error(`Missing installed guide: ${filename}`)
			const install = outside(text).replace(
				/^```bash setup-install\n[\s\S]*?^```$/m,
				`\`\`\`bash\nnpm install @ui-sdk-table/${adapter}\n\`\`\``,
			)
			// Optional links to other frameworks must also work outside the monorepo.
			files.set(
				filename,
				rewritePageLinks(install, (target) =>
					filenames.has(`${target}.md`) ? undefined : `${SITE_URL}docs/${target}.md`,
				),
			)
		}
		addExamples(files, topics, id, page.title)
		files.set(
			'llms.txt',
			`# ui-sdk-table for ${page.title}

Build the app’s table from [${page.title} parts](./${id}.md). Read [Table components](./${architectureGuide}.md) to choose a part and look up its inputs, events and behaviors. For peer dependencies and TypeScript setup see [Installation](./installation.md). Before an upgrade, read [Versions and stability](./versioning.md).

Look up imports, parts and types in the [${page.title} API reference](./api-${id}.md).

For shared behavior, read the local [column types](./reference-columns.md), [controller methods](./reference-controller.md), [view and row types](./reference-view.md), [messages](./reference-messages.md), [formulas](./reference-formulas.md) and [export types](./reference-export.md).

Read the [${page.title} examples by topic](./examples.md) for complete native source files, from a first table to a formula writer.

To study a complete composition, read the source of the \`./reference\` export of the installed \`@ui-sdk-table/${adapter}\` package: ${adapter === 'svelte' ? 'the `.svelte` files in `dist/reference`' : '`dist/reference.js` and the files it imports, whose source maps (`.js.map`) hold the source in `sourcesContent`'}, or the framework source on [reference implementation](./reference-implementation.md). The reference implementation is a working example, not the default renderer.

To have a coding agent build the table, see [Skills](./skills.md). For controls around the grid, use the ui-sdk skill and the docs/llms.txt in the installed @ui-sdk/${adapter} package.
`,
		)
		packages.set(adapter, files)
	}
	return packages
}
