import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

// The docs site on a static host: the build of `pnpm docs:build` (`--base ./`),
// served by `vp preview`, which answers `x` with `x.html` and `x/` with
// `x/index.html`, as GitHub Pages and the Cloudflare assets do. The dev server
// answers every address with one `index.html`, so it cannot show that a
// reload of an address works. The same build is served at the root of a
// domain and in a folder of GitHub Pages, so the test serves one copy at the
// root and one in the folder `ui-sdk-table/`, and runs once for each.
const port = 5188
const out = 'dist/static'
const copy = `node -e "const fs = require('node:fs'); fs.cpSync('${out}', '${out}-copy', { recursive: true }); fs.renameSync('${out}-copy', '${out}/ui-sdk-table')"`

export default defineConfig({
	testDir: './e2e',
	testMatch: 'static.host.ts',
	timeout: 60_000,
	forbidOnly: !!process.env.CI,
	reporter: 'list',
	projects: [
		{ name: 'root', use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}/` } },
		{
			name: 'folder',
			use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}/ui-sdk-table/` },
		},
	],
	webServer: {
		command: `pnpm exec vp build --base ./ --outDir ${out} && ${copy} && pnpm exec vp preview --outDir ${out} --port ${port} --strictPort`,
		port,
		reuseExistingServer: false,
		timeout: 240_000,
	},
})
