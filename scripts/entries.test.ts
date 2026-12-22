// Each package names its entries three times: `exports` (the source, which
// the workspace reads), `publishConfig.exports` (the build, which `pnpm pack`
// writes in its place) and the files of its `vp pack` build. tsdown can write
// the first two from the third (`exports.devExports`), but the Svelte package
// is built by `svelte-package`, the Angular package by the compiler of Angular
// and the standalone files of the Web package by `vp build`, so a generated
// map would cover four packages and still need a hand-written part. This test
// holds the three lists together for all seven.

import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vite-plus/test'

type Target = string | Record<string, string>
type Manifest = {
	exports: Record<string, Target>
	publishConfig?: { exports?: Record<string, Target> }
	scripts?: Record<string, string>
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dirs = readdirSync(join(root, 'packages'), { withFileTypes: true })
	.filter((item) => item.isDirectory())
	.map((item) => item.name)

const read = (dir: string) =>
	JSON.parse(readFileSync(join(root, 'packages', dir, 'package.json'), 'utf8')) as Manifest

/**
 * The one file of a source target: every condition of it names the same file.
 * A standalone module names its own declaration beside the file.
 */
function sourceOf(target: Target): string {
	if (typeof target === 'string') return target
	if (target.default && !isSource(target.default)) return target.default
	const files = new Set(Object.values(target))
	if (files.size !== 1)
		throw new Error(`The conditions name different files: ${[...files].join(', ')}`)
	return [...files][0] ?? ''
}

const isSource = (file: string) => file.startsWith('./src/')

const built = (source: string, extension: string) =>
	source.replace(/^\.\/src\//, './dist/').replace(/\.ts$/, extension)

/**
 * What `publishConfig.exports` must hold for an entry: the build of a source
 * file, with the conditions of the source and `types` for the declarations,
 * and a file that the build writes and the workspace reads too (a standalone
 * module, with a declaration of its own) as it is.
 */
function publishedOf(target: Target): Target {
	if (typeof target !== 'string' && target.default && !isSource(target.default)) return target
	const source = sourceOf(target)
	if (!isSource(source)) return source
	const conditions = typeof target === 'string' ? ['types', 'default'] : Object.keys(target)
	return Object.fromEntries(
		conditions.map((condition) => [
			condition,
			built(source, condition === 'types' ? '.d.ts' : '.js'),
		]),
	)
}

/**
 * The source files that the build of a package writes an entry for: the
 * files of its `vp pack` command, and every file of `src` for `svelte-package`
 * and for `ngc`.
 */
function builtSources(manifest: Manifest, sources: string[]): string[] {
	const scripts = Object.values(manifest.scripts ?? {})
	if (
		scripts.some((script) =>
			/svelte-package --input src |ngc -p tsconfig\.build\.json/.test(script),
		)
	)
		return sources
	const command = scripts.find((script) => script.includes('vp pack ')) ?? ''
	const args = command.slice(command.indexOf('vp pack ') + 'vp pack '.length).split(/\s+/)
	const end = args.findIndex((arg) => arg.startsWith('-') || arg === '&&')
	return args.slice(0, end === -1 ? undefined : end).map((arg) => `./${arg}`)
}

describe.each(dirs)('packages/%s', (dir) => {
	const manifest = read(dir)

	test('publishes the build of each entry that the workspace reads', () => {
		const expected = Object.fromEntries(
			Object.entries(manifest.exports).map(([subpath, target]) => [subpath, publishedOf(target)]),
		)
		expect(manifest.publishConfig?.exports).toEqual(expected)
		// Same order too: it is the order of the docs and of the size table.
		expect(Object.keys(manifest.publishConfig?.exports ?? {})).toEqual(Object.keys(expected))
	})

	test('builds every source entry, and nothing else', () => {
		const sources = Object.values(manifest.exports).map(sourceOf).filter(isSource)
		expect(builtSources(manifest, sources).toSorted()).toEqual(sources.toSorted())
	})
})
