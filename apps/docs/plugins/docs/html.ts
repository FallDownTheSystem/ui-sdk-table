import MarkdownIt from 'markdown-it'
import { addressOf, relativeAddress } from '../../src/address.ts'
import { splitFrameworkProse } from './framework-prose.ts'
import { fenceIcon } from './fence-icons.ts'
import { createHighlighter, type Highlighter } from 'shiki'
import { MARKER, rewritePageHref, rewriteSiteHref, slug, type DocPage } from './source.ts'

const themes = { light: 'github-light-default', dark: 'github-dark-default' } as const
const LANGS = [
	'vue',
	'svelte',
	'angular-ts',
	'angular-html',
	'tsx',
	'jsx',
	'ts',
	'js',
	'bash',
	'json',
	'jsonc',
	'yaml',
	'css',
	'html',
]

let highlighter: Promise<Highlighter> | undefined

/** Code as the HTML of the site. A language that the highlighter does not load is plain text. */
export async function highlight(code: string, lang: string): Promise<string> {
	highlighter ??= createHighlighter({ themes: Object.values(themes), langs: LANGS })
	const ready = await highlighter
	const lines = lang === 'text' ? code.split('\n') : []
	return ready.codeToHtml(code, {
		lang: LANGS.includes(lang) ? lang : 'text',
		themes,
		defaultColor: false,
		transformers: [
			{
				pre(node) {
					if (lang === 'text') node.properties['data-text'] = ''
				},
				line(node, line) {
					if (/^\d+\. /.test(lines[line - 1] ?? '')) this.addClassToHast(node, 'step')
				},
			},
		],
	})
}

export type Heading = { level: number; id: string; text: string }

export type RenderedSegment =
	| { html: string; framework?: string }
	| { example: string; code: string }

/**
 * A link to another page of the docs, `./first-table.md#looks`, or to a page
 * of the site without Markdown, `../sink?only=style`, as an address of the
 * site, relative to the page `from`: the same build is served at the root of
 * a domain and in a folder, and the site makes the address of a page
 * canonical before it shows the page.
 */
export function docLink(href: string, from: string): string {
	const page = addressOf(from)
	// The link to a page of the site goes first: a relative address that it gives is no link to Markdown.
	return rewritePageHref(
		rewriteSiteHref(href, (address) => relativeAddress(page, address)),
		(id) => relativeAddress(page, addressOf(id)),
	)
}

function markdown(highlighted: Map<string, string>, headings: Heading[], from: string) {
	const md = new MarkdownIt({ html: false, linkify: false, typographer: false })
	md.renderer.rules.code_inline = (tokens, index) => {
		const text = tokens[index]?.content ?? ''
		return `<code${text.length <= 30 ? ' data-short' : ''}>${md.utils.escapeHtml(text)}</code>`
	}
	md.renderer.rules.table_open = () => '<div class="table-frame"><table data-docs-table>\n'
	md.renderer.rules.table_close = () => '</table></div>\n'
	md.renderer.rules.fence = (tokens, index) => {
		const token = tokens[index]
		if (!token) return ''
		const title = /title="([^"]+)"/.exec(token.info)?.[1]
		const code = highlighted.get(`${token.info}\n${token.content}`) ?? ''
		const lang = md.utils.escapeHtml(token.info.split(/\s+/)[0] ?? '')
		if (token.info === 'text prompt setup' || token.info === 'bash setup-install') {
			return `<div data-setup-target="${lang === 'text' ? 'prompt' : 'install'}"></div>\n`
		}
		const prompt = token.info.trim().split(/\s+/).includes('prompt')
		const bar =
			title || prompt
				? `<div class="code-title"${prompt && !title ? ' data-prompt-bar' : ''}>${title ? fenceIcon(lang) : ''}${md.utils.escapeHtml(title ?? 'Prompt')}<span data-copy-target></span></div>`
				: ''
		const floating = bar ? '' : '<div data-copy-float data-copy-target></div>'
		return `<div class="code-block" data-code-frame data-lang="${lang}">${bar}${code}${floating}</div>\n`
	}
	md.core.ruler.push('headings', (state) => {
		state.tokens.forEach((token, index) => {
			if (token.type !== 'heading_open' || token.tag === 'h1') return
			const text = state.tokens[index + 1]?.children?.map((child) => child.content).join('') ?? ''
			const id = slug(text)
			token.attrSet('id', id)
			const children = state.tokens[index + 1]?.children
			if (children && !children.some((child) => child.type === 'link_open')) {
				const link = new state.Token('link_open', 'a', 1)
				link.attrSet('href', `#${id}`)
				children.unshift(link)
				children.push(new state.Token('link_close', 'a', -1))
			}
			headings.push({ level: Number(token.tag.slice(1)), id, text })
		})
	})
	md.core.ruler.push('links', (state) => {
		for (const token of state.tokens) {
			for (const child of token.children ?? []) {
				const href = child.type === 'link_open' ? child.attrGet('href') : null
				if (typeof href === 'string') child.attrSet('href', docLink(href, from))
			}
		}
	})
	return md
}

/** The code of every fenced block of a text, highlighted, by its info line and its code. */
async function highlightFences(text: string): Promise<Map<string, string>> {
	const highlighted = new Map<string, string>()
	for (const token of new MarkdownIt().parse(text, {})) {
		if (token.type !== 'fence') continue
		const lang = token.info.split(/\s+/)[0] ?? ''
		highlighted.set(
			`${token.info}\n${token.content}`,
			await highlight(token.content.replace(/\n$/, ''), lang),
		)
	}
	return highlighted
}

/** A page as HTML, in parts between its examples, with the headings for "On this page". */
export async function renderPage(
	page: DocPage,
): Promise<{ segments: RenderedSegment[]; headings: Heading[] }> {
	const headings: Heading[] = []
	const md = markdown(await highlightFences(page.source), headings, page.id)
	const segments: RenderedSegment[] = []
	const prose = (text: string) => {
		for (const section of splitFrameworkProse(text)) {
			segments.push({ html: md.render(section.text), framework: section.framework })
		}
	}
	let from = 0
	for (const match of page.source.matchAll(MARKER)) {
		prose(page.source.slice(from, match.index))
		const example = page.examples.find((item) => item.name === match[1])
		if (example)
			segments.push({ example: example.name, code: await highlight(example.code, 'vue') })
		from = match.index + match[0].length
	}
	prose(page.source.slice(from))
	return { segments, headings }
}
