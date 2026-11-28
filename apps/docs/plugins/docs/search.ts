import MarkdownIt from 'markdown-it'
import { frameworkChoices } from '../../src/docs/nav.ts'
import type { SearchSection } from '../../src/docs/search.ts'
import { splitFrameworkProse } from './framework-prose.ts'
import { MARKER, slug, type DocPage } from './source.ts'
import { readExampleVariants } from './variants.ts'

export function buildSearch(pages: readonly DocPage[]) {
	const md = new MarkdownIt()
	const buckets: Record<string, SearchSection[]> = {}
	for (const page of pages) {
		const native = frameworkChoices.find(({ id }) => page.id === id || page.id === `api-${id}`)?.id
		let heading = ''
		let anchor = ''
		const section = (framework: string = native ?? 'shared') => {
			const bucket = (buckets[framework] ??= [])
			const last = bucket.at(-1)
			if (last?.page === page.id && last.anchor === anchor) return last
			const next: SearchSection = { page: page.id, title: page.title, heading, anchor, lines: [] }
			bucket.push(next)
			return next
		}
		const addCode = (framework: string | undefined, label: string, code: string) => {
			// Examples contribute identifiers, not a second copy of their source or highlighted HTML.
			const names = [...new Set(code.match(/[A-Za-z_$][\w$-]*/g))].join(' ')
			const target = section(framework)
			;(target.code ??= []).push({ label, names: ` ${names} ` })
		}
		// Keep every framework's guide discoverable by title, without searching its foreign examples.
		if (native) section('shared').lines.push(page.description)
		for (const { text, framework } of splitFrameworkProse(page.source)) {
			const tokens = md.parse(text, {})
			for (const [i, token] of tokens.entries()) {
				if (token.type === 'fence' || token.type === 'code_block') {
					if (!/\bsetup(?:-install)?$/.test(token.info))
						addCode(
							framework,
							/title="([^"]+)"/.exec(token.info)?.[1] ?? `${heading || page.title} code`,
							token.content,
						)
					continue
				}
				if (token.type !== 'inline') continue
				const prev = tokens[i - 1]
				const plain =
					token.children
						?.map((child) =>
							child.type === 'softbreak' || child.type === 'hardbreak' ? ' ' : child.content,
						)
						.join('') ?? token.content
				if (prev?.type === 'heading_open') {
					if (prev.tag !== 'h1') {
						heading = plain
						anchor = slug(plain)
					}
					section(framework)
					continue
				}
				const marker = [...token.content.matchAll(MARKER)][0]
				if (marker) {
					const example = page.examples.find((e) => e.name === marker[1])
					if (!example) continue
					for (const variant of [
						{ framework: 'vue', ...example },
						...readExampleVariants(example.name),
					]) {
						section(variant.framework).lines.push(example.caption)
						addCode(variant.framework, `${variant.file}: ${example.caption}`, variant.code)
					}
				} else if (plain.trim()) section(framework).lines.push(plain.replace(/\s+/g, ' ').trim())
			}
		}
	}
	return buckets
}
