// The size of each published entry as a bundler adds it to an app: the built
// `dist` of the packages (run `pnpm build` first), minified, with every bare
// import external except the packages of this repository. So an adapter
// counts the code of the core that it uses, and UI SDK and the framework,
// which the app has anyway, count for nothing.
//
// `pnpm size` measures, checks the budgets of `scripts/size-budgets.json`,
// writes the section "Size" of the Installation page and the docs of the
// packages. `pnpm size --check` only measures and checks: CI runs it.

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { rolldown, type Plugin } from 'vite/rolldown'

type Target = string | { default?: string; svelte?: string }
type Manifest = {
	name: string
	publishConfig?: { exports?: Record<string, Target> }
}
type Entry = { dir: string; name: string; subpath: string; file: string }
type Size = Entry & { minified: number; gzip: number }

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

// A package of this repository resolves to its built file, as an app that
// installed it gets it; any other bare import is a peer or a dependency of
// the app.
function resolveBuilt(externals: Set<string>): Plugin {
	return {
		name: 'resolve-built',
		resolveId(source) {
			if (source.startsWith('.') || source.startsWith('/') || source.startsWith('\0')) return null
			if (/^[a-z]:[\\/]/i.test(source)) return null
			const match = /^((?:@[^/]+\/)?[^/]+)(\/.*)?$/.exec(source)
			const own = match?.[1] ? byName.get(match[1]) : undefined
			if (!own) {
				externals.add(source)
				return { id: source, external: true }
			}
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

const label = (entry: Entry) =>
	entry.subpath === '.' ? entry.name : `${entry.name}${entry.subpath.slice(1)}`

// A `/browser` entry holds everything, UI SDK too, and a page without a
// bundler loads the file as it ships.
const standalone = (entry: Entry) => entry.subpath.split('/').at(-1) === 'browser'

const sizeOf = (code: string | Uint8Array) => {
	const bytes = Buffer.from(code)
	return { minified: bytes.length, gzip: gzipSync(bytes).length }
}

async function measure(entry: Entry): Promise<Size> {
	if (!existsSync(entry.file))
		throw new Error(`${entry.file} is missing: run \`pnpm build\` first.`)
	const input = '\0entry'
	const externals = new Set<string>()
	const bundle = await rolldown({
		input,
		platform: 'browser',
		logLevel: 'silent',
		plugins: [
			{
				name: 'entry',
				resolveId: (source) => (source === input ? input : null),
				load: (id) =>
					id === input ? `export * from ${JSON.stringify(entry.file.replaceAll('\\', '/'))}` : null,
			},
			resolveBuilt(externals),
			compileSvelte,
		],
	})
	try {
		const { output } = await bundle.generate({ format: 'esm', minify: true })
		if (standalone(entry)) {
			if (externals.size > 0)
				throw new Error(
					`${label(entry)} is for a page without a bundler and imports ${[...externals].join(', ')}.`,
				)
			return { ...entry, ...sizeOf(readFileSync(entry.file)) }
		}
		let minified = 0
		let gzip = 0
		for (const chunk of output) {
			if (chunk.type !== 'chunk') continue
			const size = sizeOf(chunk.code)
			minified += size.minified
			gzip += size.gzip
		}
		return { ...entry, minified, gzip }
	} finally {
		await bundle.close()
	}
}

const sizes: Size[] = []
for (const entry of entries) sizes.push(await measure(entry))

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
	const line = `${label(size)}: ${kB(size.minified)} minified, ${size.gzip} bytes gzip`
	if (budget === undefined) problems.push(`${line}, and no budget in scripts/size-budgets.json.`)
	else if (size.gzip > budget)
		problems.push(
			`${line}, over its budget of ${kB(budget)} gzip (${size.gzip} > ${budget} bytes).`,
		)
	console.log(`${line}${budget === undefined ? '' : `, budget ${kB(budget)}`}`)
}
for (const [dir, list] of Object.entries(budgets))
	for (const subpath of Object.keys(list))
		if (!sizes.some((size) => size.dir === dir && size.subpath === subpath))
			problems.push(
				`scripts/size-budgets.json has a budget for ${dir} ${subpath}, which is no entry.`,
			)

if (!check) {
	const core = packages.find((item) => item.dir === 'core')?.name
	const rows = sizes.map(
		(size) => `| \`${label(size)}\` | ${kB(size.minified)} | ${kB(size.gzip)} |`,
	)
	const section = [
		'## Size',
		'',
		`Each entry whole, minified and compressed with gzip, as a bundler adds it to your app. An adapter counts the code of \`${core}\` that it uses. UI SDK and your framework do not count: your app has them already. A bundler that drops unused exports adds less than the whole entry. The \`/browser\` entries of the Web package hold UI SDK too, for a page without a bundler, and count as the file ships.`,
		'',
		'| Entry | Minified | Gzip |',
		'| --- | --- | --- |',
		...rows,
		'',
		'',
	].join('\n')
	const text = readFileSync(page, 'utf8').replaceAll('\r\n', '\n')
	const start = text.indexOf('## Size\n')
	if (start < 0) throw new Error('The Installation page has no section "## Size".')
	const next = text.indexOf('\n## ', start + 1)
	const updated = text.slice(0, start) + section + (next < 0 ? '' : text.slice(next + 1))
	if (updated !== text) {
		writeFileSync(page, updated)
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
