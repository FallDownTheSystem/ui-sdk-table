// Packs each package as the release publishes it and checks the tarball:
// publint for the manifest and its files, and attw for the types of each
// entry. `pnpm pack` applies `publishConfig.exports` and runs `prepack`, which
// builds the package, so the check sees what npm gets.
//
// `pnpm packs` packs every package into a folder that it removes after.
// `pnpm packs --out <folder> [<package folder>...]` keeps the tarballs there:
// the release publishes them.

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkPackage, createPackageFromTarballData, type Problem } from '@arethetypeswrong/core'
import { publint } from 'publint'
import { formatMessage } from 'publint/utils'

type Manifest = {
	name: string
	version: string
	publishConfig?: { exports?: Record<string, string | Record<string, string>> }
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const outAt = args.indexOf('--out')
const outArg = outAt === -1 ? undefined : args[outAt + 1]
if (outAt !== -1 && !outArg) throw new Error('`--out` needs a folder.')
const out = outArg ? resolve(outArg) : mkdtempSync(join(tmpdir(), 'ui-sdk-table-packs-'))
mkdirSync(out, { recursive: true })
const named =
	outAt === -1 ? args : args.filter((_, index) => index !== outAt && index !== outAt + 1)
// The core goes first: an adapter needs its version on npm.
const dirs = named.length
	? named
	: readdirSync(join(root, 'packages'), { withFileTypes: true })
			.filter((item) => item.isDirectory())
			.map((item) => item.name)
			.toSorted((a, b) => Number(b === 'core') - Number(a === 'core'))

// A consumer of these packages is ESM with a bundler or Node 16+, so the
// resolutions of `node10` and of a CommonJS import count for nothing (the
// profile `esm-only` of attw).
const ignored = new Set(['node10', 'node16-cjs'])

function describe(problem: Problem): string {
	const where = [
		'entrypoint' in problem ? problem.entrypoint : undefined,
		'resolutionKind' in problem ? problem.resolutionKind : undefined,
		'fileName' in problem ? problem.fileName : undefined,
		'moduleSpecifier' in problem ? problem.moduleSpecifier : undefined,
		'resolutionOption' in problem ? problem.resolutionOption : undefined,
	].filter(Boolean)
	return `${problem.kind}${where.length ? ` (${where.join(', ')})` : ''}`
}

// The folder goes to pnpm as an argument and never through a shell, which
// would expand a `$` or a `%` in it. Under `pnpm packs`, `npm_execpath` is the
// script of pnpm, which Node runs as it is: Windows runs a `.cmd` file only
// through a shell.
const script = process.env.npm_execpath
const viaNode = !!script && /\.[cm]?js$/.test(script)
const pnpm = viaNode ? process.execPath : 'pnpm'
const pnpmArgs = viaNode && script ? [script] : []

const failures: string[] = []
for (const dir of dirs) {
	const folder = join(root, 'packages', dir)
	const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as Manifest
	execFileSync(pnpm, [...pnpmArgs, 'pack', '--pack-destination', out], {
		cwd: folder,
		stdio: ['ignore', 'ignore', 'inherit'],
	})
	const file = join(out, `${manifest.name}-${manifest.version}.tgz`)
	const data = readFileSync(file)
	const tarball = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
	const problems: string[] = []

	const lint = await publint({ pack: { tarball }, strict: true })
	for (const message of lint.messages) {
		const text = `publint ${message.type}: ${formatMessage(message, lint.pkg) ?? message.code}`
		if (message.type === 'suggestion') console.log(`${manifest.name}: ${text}`)
		else problems.push(text)
	}

	// An entry without `types`, like a standalone module for a page without a
	// bundler, has no types on purpose.
	const untyped = Object.entries(manifest.publishConfig?.exports ?? {})
		.filter(([, target]) => typeof target === 'string')
		.map(([subpath]) => subpath)
	const result = await checkPackage(createPackageFromTarballData(new Uint8Array(data)), {
		excludeEntrypoints: untyped,
	})
	if (!result.types) problems.push('attw: the package has no types.')
	else {
		const visible = new Set<number>()
		for (const entrypoint of Object.values(result.entrypoints))
			for (const [kind, resolution] of Object.entries(entrypoint.resolutions))
				if (!ignored.has(kind))
					for (const index of resolution.visibleProblems ?? []) visible.add(index)
		result.problems.forEach((problem, index) => {
			// TypeScript alone resolves no `.svelte` file under `node16`; the Svelte
			// tools of an app (svelte-check, the language server) read the
			// `.svelte.d.ts` beside it.
			const svelte =
				problem.kind === 'InternalResolutionError' && problem.moduleSpecifier.endsWith('.svelte')
			if (visible.has(index) && !svelte) problems.push(`attw: ${describe(problem)}`)
		})
	}

	console.log(
		`${manifest.name}: ${problems.length ? `${problems.length} problems` : 'no problems'}`,
	)
	failures.push(...problems.map((problem) => `${manifest.name}: ${problem}`))
}

if (!outArg) rmSync(out, { recursive: true, force: true })
if (failures.length) {
	console.error(`\n${failures.join('\n')}`)
	process.exit(1)
}
