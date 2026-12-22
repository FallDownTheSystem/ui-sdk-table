import { frameworkChoices } from '../../src/docs/nav.ts'

type Section = { framework?: string; text: string }

const referenceMarker = '<AdapterReference />'
const referenceTerms = {
	react: 'props, callbacks and render functions',
	vue: 'props, events and scoped slots',
	svelte: 'props, bindings and snippets',
	solid: 'props, callbacks and JSX children',
	angular: 'directives, inputs, outputs and templates',
	'web-components': 'custom elements, properties and DOM events',
}

export function hasFrameworkProse(text: string) {
	return text.includes('<!-- framework:') || text.includes(referenceMarker)
}

/** Framework notes share the surrounding section's heading and deep link. */
export function splitFrameworkProse(text: string): Section[] {
	if (!hasFrameworkProse(text)) return [{ text }]
	const sections: Section[] = []
	let framework: string | undefined
	let lines: string[] = []
	let fence = ''
	const flush = () => {
		const text = lines.join('\n')
		if (text.trim()) sections.push({ text, framework })
		lines = []
	}
	for (const line of text.split('\n')) {
		const delimiter = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1]
		if (fence) {
			if (line.trim().startsWith(fence) && /^(`+|~+)$/.test(line.trim())) fence = ''
		} else if (delimiter) fence = delimiter
		else if (line === referenceMarker) {
			if (framework) throw new Error('Put the adapter reference outside framework notes')
			flush()
			for (const { id, name } of frameworkChoices) {
				sections.push({
					framework: id,
					text: `For ${referenceTerms[id]}, see the [${name} API reference](./api-${id}.md).`,
				})
			}
			continue
		} else if (line.startsWith('<!-- framework:')) {
			const id = /^<!-- framework:([\w-]+) -->$/.exec(line)?.[1]
			if (framework || !frameworkChoices.some((choice) => choice.id === id))
				throw new Error(`Invalid framework note: ${line}`)
			flush()
			framework = id
			continue
		} else if (line === '<!-- /framework -->') {
			if (!framework) throw new Error('Unexpected end of framework note')
			flush()
			framework = undefined
			continue
		} else if (framework && /^#{1,6} /.test(line))
			throw new Error('Put shared headings outside framework notes')
		lines.push(line)
	}
	if (framework) throw new Error(`Unclosed framework note: ${framework}`)
	flush()
	return sections
}
