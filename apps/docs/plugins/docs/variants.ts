import { existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { DOCS_ROOT, readText } from './source.ts'

const targets = [
	['react', 'react', 'tsx'],
	['svelte', 'svelte', 'svelte'],
	['solid', 'solid', 'tsx'],
	['web-components', 'web', 'ts'],
] as const

export function readExampleVariants(name: string, root = DOCS_ROOT) {
	return targets.flatMap(([framework, folder, lang]) => {
		const path = join(root, 'framework-examples', folder, `${name}.${lang}`)
		return existsSync(path)
			? [{ framework, file: basename(path), path, code: readText(path).trim(), lang }]
			: []
	})
}
