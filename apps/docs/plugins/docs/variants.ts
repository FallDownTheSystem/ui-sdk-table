import { existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { DOCS_ROOT, readText } from './source.ts'

const targets = [
	['react', 'react', 'tsx', 'tsx'],
	['svelte', 'svelte', 'svelte', 'svelte'],
	['solid', 'solid', 'tsx', 'tsx'],
	['angular', 'angular', 'ts', 'angular-ts'],
	['web-components', 'web', 'ts', 'ts'],
] as const

export function readExampleVariants(name: string, root = DOCS_ROOT) {
	return targets.flatMap(([framework, folder, extension, lang]) => {
		const path = join(root, 'framework-examples', folder, `${name}.${extension}`)
		return existsSync(path)
			? [{ framework, file: basename(path), path, code: readText(path).trim(), lang }]
			: []
	})
}
