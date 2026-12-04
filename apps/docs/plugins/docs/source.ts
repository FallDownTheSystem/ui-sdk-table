import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { frameworkChoices, groups, type SectionId } from '../../src/docs/nav.ts'
import { adapterReference } from './adapter-reference.ts'
import { componentPage } from './component-pages.ts'
import { expandMembers } from './reference.ts'
import { hasFrameworkProse } from './framework-prose.ts'

/** The folder of the docs in the docs app: `pages/`, `examples/`, `nav.ts` and the heads of the generated files. */
export const DOCS_ROOT = fileURLToPath(new URL('../../src/docs', import.meta.url))

export type Example = {
	/** The path under `examples/` without `.vue`, such as `first-table/people`. */
	name: string
	/** The file name that the page shows, such as `people.vue`. */
	file: string
	/** The absolute path of the file. */
	path: string
	code: string
	/** What to try in the example. */
	caption: string
}

export type DocPage = {
	id: string
	frameworkMarkdown: boolean
	title: string
	/** The first paragraph of the page: one sentence that says what the page is for. */
	description: string
	group: string
	/** The heading that the menu shows the page under, inside its group. */
	topic?: string
	/** The Markdown of the page, with its example markers and its reference lists written out. */
	source: string
	examples: Example[]
}

export type Docs = {
	pages: DocPage[]
	groups: { title: string; section: SectionId; inline: boolean; pages: DocPage[] }[]
	/** The text above the pages in `llms.txt`. */
	llms: string
	/** The text above the list of the pages in the `README.md` of the package docs. */
	readme: string
}

/** A marker of an example stands on a line of its own. */
export const MARKER = /^<Example name="([^"]+)" caption="([^"]+)" \/>$/gm

/** A link of a page to another page names the Markdown file of that page: `styling.md`. */
const PAGE_FILE = String.raw`([\w-]+)\.md`
/** A link in the Markdown of a page: `](./styling.md` before a `)` or a `#`. */
const TEXT_LINK = new RegExp(String.raw`\]\(\.\/${PAGE_FILE}(?=[#)])`, 'g')
/** A link as markdown-it reads it: `./styling.md#looks`. */
const HREF_LINK = new RegExp(String.raw`^(?:\.\/)?${PAGE_FILE}(#[\w-]*)?$`)

/**
 * The links of a Markdown text to other pages, each to the path that `to`
 * gives for the id of its page; a heading after it stays. A link for which
 * `to` gives nothing stays as it is.
 */
export function rewritePageLinks(text: string, to: (id: string) => string | undefined): string {
	return text.replace(TEXT_LINK, (link, id: string) => {
		const path = to(id)
		return path === undefined ? link : `](${path}`
	})
}

/** One link of a page as markdown-it reads it, to the path that `to` gives for the id of its page, with its heading. */
export function rewritePageHref(href: string, to: (id: string) => string): string {
	const [, id, heading = ''] = HREF_LINK.exec(href) ?? []
	return id ? `${to(id)}${heading}` : href
}

/** The site of the docs, for a file that a package carries outside it. */
export const SITE_URL = 'https://ui-sdk-table.fdts.dev/'

/**
 * A link of a page to a page of the site without Markdown, such as the sink,
 * is written from where the docs of the package stand on the site (`docs/`):
 * `](../sink?only=style)`. The address ends at a `?`, a `#` or the `)`.
 */
const SITE_TEXT_LINK = /\]\(\.\.\/([\w/-]*)(?=[?#)])/g
/** A link to a page of the site without Markdown as markdown-it reads it: `../sink?only=style`. */
const SITE_HREF_LINK = /^\.\.\/([\w/-]*)([?#].*)?$/

/** The links of a Markdown text to a page of the site without Markdown, each to the path that `to` gives for its address. */
export function rewriteSiteLinks(text: string, to: (address: string) => string): string {
	return text.replace(SITE_TEXT_LINK, (_, address: string) => `](${to(address)}`)
}

/** One link to a page of the site without Markdown as markdown-it reads it, to the path that `to` gives for its address. */
export function rewriteSiteHref(href: string, to: (address: string) => string): string {
	const [, address, rest = ''] = SITE_HREF_LINK.exec(href) ?? []
	return address === undefined ? href : `${to(address)}${rest}`
}

/** The id of a heading, as the site gives it and a link with `#` names it. */
export const slug = (text: string) =>
	text
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s-]/gu, '')
		.trim()
		.replace(/\s+/g, '-')

export function readText(path: string | URL): string {
	return readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
}

function readPage(root: string, id: string, group: string, topic?: string): DocPage {
	const path = join(root, 'pages', `${id}.md`)
	const native = frameworkChoices.find((choice) => `api-${choice.id}` === id)
	const generated = native ? adapterReference(native.adapter) : componentPage(id)
	if (!generated && !existsSync(path))
		throw new Error(`The docs list the page "${id}", and pages/${id}.md is missing.`)
	const source = generated ?? expandMembers(readText(path))
	const head = /^# (.+)\n\n(.+)\n/.exec(source)
	if (!head?.[1] || !head[2]) {
		throw new Error(
			`pages/${id}.md starts with "# Title", an empty line and one sentence that says what the page is for.`,
		)
	}
	const examples = [...source.matchAll(MARKER)].map(([, name = '', caption = '']) => {
		const file = join(root, 'examples', `${name}.vue`)
		if (!existsSync(file)) {
			throw new Error(
				`pages/${id}.md names the example "${name}", and examples/${name}.vue is missing. The examples are: ${exampleNames(root).join(', ')}.`,
			)
		}
		return {
			name,
			file: `${name.split('/').at(-1)}.vue`,
			path: file,
			code: readText(file).trim(),
			caption,
		}
	})
	return {
		id,
		frameworkMarkdown: hasFrameworkProse(source),
		title: head[1],
		description: head[2],
		group,
		topic,
		source,
		examples,
	}
}

/** Every example file, by name. */
export function exampleNames(root = DOCS_ROOT): string[] {
	const folder = join(root, 'examples')
	if (!existsSync(folder)) return []
	return readdirSync(folder, { recursive: true, encoding: 'utf8' })
		.filter((file) => file.endsWith('.vue'))
		.map((file) => file.replaceAll('\\', '/').replace(/\.vue$/, ''))
		.toSorted()
}

/** Reads every page of the docs with its examples, in the order of `nav.ts`. */
export function readDocs(root = DOCS_ROOT): Docs {
	const listed = groups.flatMap((group) => group.pages)
	const files = readdirSync(join(root, 'pages')).filter((file) => file.endsWith('.md'))
	for (const file of files) {
		const id = file.replace(/\.md$/, '')
		if (!listed.includes(id)) throw new Error(`pages/${file} is in no group of nav.ts.`)
	}
	const read = groups.map((group) => ({
		title: group.title,
		section: group.section,
		inline: group.inline ?? false,
		pages: group.pages.map((id) =>
			readPage(
				root,
				id,
				group.title,
				group.topics?.find((topic) => (topic.pages as readonly string[]).includes(id))?.title,
			),
		),
	}))
	return {
		pages: read.flatMap((group) => group.pages),
		groups: read,
		llms: readText(join(root, 'llms.md')).trim(),
		readme: readText(join(root, 'readme.md')).trim(),
	}
}
