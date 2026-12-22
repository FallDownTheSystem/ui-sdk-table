// The size of each published entry as a bundler adds it to an app: the built
// `dist` of the packages (run `pnpm build` first), minified, with every bare
// import external except the packages of this repository. So an adapter
// counts the code of the core that it uses, and UI SDK and the framework,
// which the app has anyway, count for nothing. A prebuilt file (a standalone
// module, whose declaration is not the one that the build writes beside it)
// counts as it ships.
//
// A budget holds the bytes of the package itself: an adapter is measured
// again with the core external, so a change of the core moves the budget of
// the core and of no adapter. The Installation page shows the totals.
//
// `pnpm size` measures, checks the budgets of `scripts/size-budgets.json`,
// writes the table of the section "Size" of the Installation page and the
// docs of the packages. `pnpm size --check` only measures and checks, and
// fails when the table of the page differs from the sizes: CI runs it.

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { rolldown, type Plugin } from 'vite/rolldown'
import { linkAngular, production } from '../packages/angular/compile.ts'

type Target = string | { default?: string; svelte?: string; types?: string }
type Manifest = {
	name: string
	publishConfig?: { exports?: Record<string, Target> }
}
type Entry = { dir: string; name: string; subpath: string; file: string; prebuilt: boolean }
type Bytes = { minified: number; gzip: number }
type Size = Entry & { total: Bytes; own: Bytes }

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const budgetsFile = join(root, 'scripts/size-budgets.json')
const page = join(root, 'apps/docs/src/docs/pages/installation.md')
const check = process.argv.includes('--check')

// The packages and their entries come from the manifests, so a new entry or a
// new name needs no change here.
const packages = readdirSync(join(root, 'packages'), { withFileTypes: true })
	.filter((item) => item.isDirectory())
	.map((item) => {
		const dir = item.name
		const manifest = JSON.parse(
			readFileSync(join(root, 'packages', dir, 'package.json'), 'utf8'),
		) as Manifest
		const exports = manifest.publishConfig?.exports
		if (!exports) throw new Error(`packages/${dir}/package.json has no publishConfig.exports.`)
		return { dir, name: manifest.name, exports }
	})
const byName = new Map(packages.map((item) => [item.name, item]))

function fileOf(dir: string, target: Target): string {
	const path = typeof target === 'string' ? target : (target.svelte ?? target.default)
	if (!path) throw new Error(`An entry of packages/${dir} has no default file.`)
	return join(root, 'packages', dir, path)
}

const entries: Entry[] = packages.flatMap(({ dir, name, exports }) =>
	Object.entries(exports).map(([subpath, target]) => ({
		dir,
		name,
		subpath,
		file: fileOf(dir, target),
		prebuilt:
			typeof target === 'string' || target.types !== target.default?.replace(/\.js$/, '.d.ts'),
	})),
)

// The root has no Svelte of its own; the Svelte package has the compiler.
type SvelteCompiler = {
	compile: (
		source: string,
		options: { filename: string; generate: 'client' },
	) => {
		js: { code: string }
	}
}
const { compile } = createRequire(join(root, 'packages/svelte/package.json'))(
	'svelte/compiler',
) as SvelteCompiler

/**
 * A package of this repository resolves to its built file, as an app that
 * installed it gets it, unless it is `external`; any other bare import is a
 * peer or a dependency of the app.
 */
function resolveBuilt(external: (name: string) => boolean): Plugin {
	return {
		name: 'resolve-built',
		resolveId(source) {
			if (source.startsWith('.') || source.startsWith('/') || source.startsWith('\0')) return null
			if (/^[a-z]:[\\/]/i.test(source)) return null
			const match = /^((?:@[^/]+\/)?[^/]+)(\/.*)?$/.exec(source)
			const own = match?.[1] ? byName.get(match[1]) : undefined
			if (!own || external(own.name)) return { id: source, external: true }
			const subpath = `.${match?.[2] ?? ''}`
			const target = own.exports[subpath]
			if (!target) throw new Error(`${own.name} has no entry ${subpath}.`)
			return fileOf(own.dir, target)
		},
	}
}

// The Svelte package ships components; the Svelte plugin of an app compiles them.
const compileSvelte: Plugin = {
	name: 'compile-svelte',
	transform(code, id) {
		if (!id.endsWith('.svelte')) return null
		return compile(code, { filename: id, generate: 'client' }).js.code
	},
}

// The Angular package ships partly compiled; the build of an app finishes it.
const link: Plugin = {
	name: 'link-angular',
	transform: (code, id) => linkAngular(code, id),
}

const label = (entry: Entry) =>
	entry.subpath === '.' ? entry.name : `${entry.name}${entry.subpath.slice(1)}`

const sizeOf = (code: string | Uint8Array): Bytes => {
	const bytes = Buffer.from(code)
	return { minified: bytes.length, gzip: gzipSync(bytes).length }
}

/** The entry whole, bundled and minified, with the packages of this repository that `external` names left out. */
async function bundled(entry: Entry, external: (name: string) => boolean): Promise<Bytes> {
	const input = '\0entry'
	const bundle = await rolldown({
		input,
		platform: 'browser',
		logLevel: 'silent',
		transform: { define: production },
		plugins: [
			{
				name: 'entry',
				resolveId: (source) => (source === input ? input : null),
				load: (id) =>
					id === input ? `export * from ${JSON.stringify(entry.file.replaceAll('\\', '/'))}` : null,
			},
			resolveBuilt(external),
			compileSvelte,
			link,
		],
	})
	try {
		const { output } = await bundle.generate({ format: 'esm', minify: true })
		const total = { minified: 0, gzip: 0 }
		for (const chunk of output) {
			if (chunk.type !== 'chunk') continue
			const size = sizeOf(chunk.code)
			total.minified += size.minified
			total.gzip += size.gzip
		}
		return total
	} finally {
		await bundle.close()
	}
}

async function measure(entry: Entry): Promise<Size> {
	if (!existsSync(entry.file))
		throw new Error(`${entry.file} is missing: run \`pnpm build\` first.`)
	if (entry.prebuilt) {
		const shipped = sizeOf(readFileSync(entry.file))
		return { ...entry, total: shipped, own: shipped }
	}
	const [total, own] = await Promise.all([
		bundled(entry, () => false),
		bundled(entry, (name) => name !== entry.name),
	])
	return { ...entry, total, own }
}

const sizes = await Promise.all(entries.map(measure))

const kB = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`

// Budgets are keyed by the folder of a package and the entry, so a new name
// of a package keeps them.
const budgets = JSON.parse(readFileSync(budgetsFile, 'utf8')) as Record<
	string,
	Record<string, number>
>
const problems: string[] = []
for (const size of sizes) {
	const budget = budgets[size.dir]?.[size.subpath]
	const own = size.own.gzip === size.total.gzip ? '' : `, ${size.own.gzip} bytes gzip of its own`
	const line = `${label(size)}: ${kB(size.total.minified)} minified, ${size.total.gzip} bytes gzip${own}`
	if (budget === undefined) problems.push(`${line}, and no budget in scripts/size-budgets.json.`)
	else if (size.own.gzip > budget)
		problems.push(
			`${line}, over its budget of ${kB(budget)} gzip (${size.own.gzip} > ${budget} bytes).`,
		)
	console.log(`${line}${budget === undefined ? '' : `, budget ${kB(budget)}`}`)
}
for (const [dir, list] of Object.entries(budgets))
	for (const subpath of Object.keys(list))
		if (!sizes.some((size) => size.dir === dir && size.subpath === subpath))
			problems.push(
				`scripts/size-budgets.json has a budget for ${dir} ${subpath}, which is no entry.`,
			)

// Only the table is written: the text of the section around it is the page's.
const table = [
	'| Entry | Minified | Gzip |',
	'| --- | --- | --- |',
	...sizes.map(
		(size) => `| \`${label(size)}\` | ${kB(size.total.minified)} | ${kB(size.total.gzip)} |`,
	),
].join('\n')
const original = readFileSync(page, 'utf8')
const eol = original.includes('\r\n') ? '\r\n' : '\n'
const text = original.replaceAll('\r\n', '\n')
const section = text.indexOf('\n## Size\n')
if (section < 0) throw new Error('The Installation page has no section "## Size".')
const end = text.indexOf('\n## ', section + 1)
const start = text.indexOf('\n| Entry |', section)
if (start < 0 || (end >= 0 && start > end))
	throw new Error('The section "## Size" of the Installation page has no table.')
const stop = text.indexOf('\n\n', start + 1)
const updated = text.slice(0, start + 1) + table + (stop < 0 ? '\n' : text.slice(stop))
if (updated !== text) {
	if (check)
		problems.push(
			'The table of the section "Size" on the Installation page differs from these sizes: run `pnpm size` and commit it.',
		)
	else {
		writeFileSync(page, updated.replaceAll('\n', eol))
		execFileSync(process.execPath, [join(root, 'apps/docs/plugins/docs/write.ts')], {
			cwd: root,
			stdio: 'inherit',
		})
	}
}

if (problems.length > 0) {
	console.error(`\n${problems.join('\n')}`)
	process.exit(1)
}
