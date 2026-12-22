import {
	createCompilerHost,
	createProgram,
	formatDiagnostics,
	readConfiguration,
	type Program,
} from '@angular/compiler-cli'
import linker from '@angular/compiler-cli/linker/babel'
import { transformAsync } from '@babel/core'
import type { Plugin } from 'vite'

/**
 * The packages that go through the linker. Vite must not bundle them before
 * their first use (`optimizeDeps.exclude`): it would link nothing.
 */
export const partlyCompiled = [
	'@angular/common',
	'@angular/core',
	'@angular/platform-browser',
	'@ui-sdk/angular',
]

/** What the build of an Angular app defines for production, which drops the names and checks of development. */
export const production = { ngDevMode: 'false', ngJitMode: 'false' }

const slashes = (path: string) => path.replaceAll('\\', '/')

/**
 * Finishes a library that ships partly compiled, as Angular's own packages, UI
 * SDK and this package do. The build of an Angular app does it with the same
 * linker; `undefined` for a file that needs nothing.
 */
export async function linkAngular(code: string, file: string) {
	if (!code.includes('ɵɵngDeclare')) return undefined
	const result = await transformAsync(code, {
		filename: file,
		plugins: [linker],
		babelrc: false,
		configFile: false,
		compact: false,
	})
	// An empty map: the one that the library ships fits its file before the linker.
	return result?.code ? { code: result.code, map: { mappings: '' } } : undefined
}

/**
 * Angular files of the workspace for Vite, as Angular's own compiler writes
 * them. The compiler reads the types of a whole program, so the first Angular
 * file that a page asks for compiles every file of `tsconfig`, and a run
 * without one compiles nothing.
 */
export function angular(tsconfig: string): Plugin {
	let output: Map<string, string> | undefined
	let last: Program | undefined

	function compile() {
		const config = readConfiguration(tsconfig, {
			noEmit: false,
			declaration: false,
			inlineSourceMap: true,
			inlineSources: true,
			tsBuildInfoFile: undefined,
		})
		if (config.errors.length) throw new Error(formatDiagnostics(config.errors))
		const written = new Map<string, string>()
		const host = createCompilerHost({ options: config.options })
		host.writeFile = (_file, data, _bom, _onError, sources) => {
			const source = sources?.[0]
			if (source) written.set(slashes(source.fileName).toLowerCase(), data)
		}
		const program = createProgram({
			rootNames: config.rootNames,
			options: config.options,
			host,
			oldProgram: last,
		})
		// The type check is `ngc --noEmit`; here only what stops the compiler counts.
		const errors = program.getNgStructuralDiagnostics()
		if (errors.length) throw new Error(formatDiagnostics(errors))
		program.emit()
		last = program
		return written
	}

	return {
		name: 'angular-compiler',
		enforce: 'pre',
		config: (_config, { command }) => (command === 'build' ? { define: production } : undefined),
		async transform(code, id) {
			const [file = id] = id.split('?')
			if (/\.[cm]?js$/.test(file)) return linkAngular(code, file)
			if (!file.endsWith('.ts') || !/^\s*@(?:Component|Directive|Injectable|Pipe)\(/m.test(code))
				return undefined
			output ??= compile()
			const compiled = output.get(slashes(file).toLowerCase())
			if (!compiled) throw new Error(`${file} is not in the program of ${tsconfig}.`)
			return compiled
		},
		// The first request would wait for the compiler, and its page with it.
		configureServer() {
			if (!process.env.VITEST) setTimeout(() => (output ??= compile()))
		},
		watchChange() {
			output = undefined
		},
		handleHotUpdate({ file }) {
			if (file.endsWith('.ts')) output = undefined
		},
	}
}
