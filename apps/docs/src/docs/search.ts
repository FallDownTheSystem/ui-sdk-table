export type SearchSection = {
	page: string
	title: string
	heading: string
	anchor: string
	lines: string[]
	code?: { label: string; names: string }[]
}

export type SearchHit = { value: string; label: string; snippet: string }

function excerpt(line: string, at: number) {
	const start = at <= 80 ? 0 : line.lastIndexOf(' ', at - 45) + 1 || at - 45
	const end = start + 150
	return `${start ? '…' : ''}${line.slice(start, end).trim()}${line.length > end ? '…' : ''}`
}

/** `href` gives the link of a page, so the value of a hit opens its page and heading. */
export function searchDocs(
	sections: readonly SearchSection[],
	query: string,
	href: (page: string) => string,
): SearchHit[] {
	const phrase = query.trim().toLowerCase()
	if (!phrase) return []
	const terms = phrase.split(/\s+/)
	const best = new Map<string, SearchHit & { score: number }>()
	for (const section of sections) {
		const { page, anchor, heading, title, lines } = section
		const label = heading ? `${title} › ${heading}` : title
		const name = (heading || title).toLowerCase()
		let score =
			name === phrase
				? 100
				: name.includes(phrase)
					? 85
					: terms.every((t) => name.includes(t))
						? 70
						: 0
		// A page named for the query beats its mentions and repeated section headings.
		if (score && !heading) score += 5
		let snippet = excerpt(lines[0] ?? '', 0)
		for (const line of lines) {
			const lower = line.toLowerCase()
			const at = lower.indexOf(phrase)
			let weight = 0
			if (at >= 0) {
				const whole =
					!/[\w$]/.test(lower.charAt(at - 1)) && !/[\w$]/.test(lower.charAt(at + phrase.length))
				weight = whole ? (at === 0 ? 65 : 55) : 35
			} else if (terms.every((t) => lower.includes(t))) weight = 25
			if (weight > score) {
				score = weight
				snippet = excerpt(line, at >= 0 ? at : lower.indexOf(terms[0] ?? ''))
			}
		}
		for (const { names, label } of section.code ?? []) {
			if (score >= 40 || !names.toLowerCase().includes(` ${phrase} `)) continue
			score = 40
			snippet = `${label} · ${query.trim()}`
		}
		const value = `${href(page)}${anchor ? `#${anchor}` : ''}`
		if (score > (best.get(value)?.score ?? 0)) best.set(value, { value, label, snippet, score })
	}
	return [...best.values()].sort((a, b) => b.score - a.score).slice(0, 24)
}
