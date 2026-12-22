import { existsSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

// The render benchmark measures the production build: the development builds
// of React, Vue, Svelte, Solid and Angular check more than a person's browser runs, and
// not by the same amount. One worker, so no other page takes the processor.
const port = 5187
const out = 'dist/bench'

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/** The last change of a file or of any file in a folder. */
function changed(path: string): number {
	if (!existsSync(path)) return 0
	const stat = statSync(path)
	if (!stat.isDirectory()) return stat.mtimeMs
	return Math.max(
		stat.mtimeMs,
		...readdirSync(path, { recursive: true, encoding: 'utf8' }).map(
			(file) => statSync(`${path}/${file}`).mtimeMs,
		),
	)
}

// The workspace resolves every package to its `src`, so the build holds them too.
const sources = [
	...['src', 'plugins', 'public', 'index.html', 'vite.config.ts'].map((path) => at(`./${path}`)),
	...readdirSync(at('../../packages')).map((name) => at(`../../packages/${name}/src`)),
	at('../../pnpm-lock.yaml'),
]

// A run after a change of the measurement alone needs no new build: the build
// is made again only when a source is newer. `BENCH_REBUILD=1` builds in any case.
const fresh =
	!process.env.BENCH_REBUILD &&
	changed(at(`./${out}/index.html`)) > Math.max(...sources.map(changed))

export default defineConfig({
	testDir: './e2e',
	testMatch: 'render.bench.ts',
	timeout: 10 * 60_000,
	workers: 1,
	reporter: 'list',
	use: {
		...devices['Desktop Chrome'],
		baseURL: `http://localhost:${port}`,
	},
	webServer: {
		command: `${fresh ? '' : `pnpm exec vp build --outDir ${out} && `}pnpm exec vp preview --outDir ${out} --port ${port} --strictPort`,
		port,
		reuseExistingServer: false,
		timeout: 180_000,
	},
})
