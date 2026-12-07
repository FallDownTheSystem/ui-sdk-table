import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

// The docs site on a static host: the build of `pnpm docs:build` (`--base ./`),
// served by `vp preview`, which answers `x` with `x.html` and `x/` with
// `x/index.html`, as GitHub Pages and the Cloudflare assets do. The dev server
// answers every address with one `index.html`, so it cannot show that a
// reload of an address works. The same build is served at the root of a
// domain and in a folder of GitHub Pages, so a second preview serves the same
// files in the folder `ui-sdk-table/`, and the test runs once for each.
const port = 5188
const folderPort = 5189
const out = 'dist/static'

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
			use: {
				...devices['Desktop Chrome'],
				baseURL: `http://localhost:${folderPort}/ui-sdk-table/`,
			},
		},
	],
	// Playwright starts the servers in this order, so the build is there before the second starts.
	webServer: [
		{
			command: `pnpm exec vp build --base ./ --outDir ${out} && pnpm exec vp preview --outDir ${out} --port ${port} --strictPort`,
			port,
			reuseExistingServer: false,
			timeout: 240_000,
		},
		{
			// Vite+ refuses a second preview of one project unless the lock is bypassed;
			// this one serves the same build in a folder on purpose.
			command: `pnpm exec vp preview --outDir ${out} --base /ui-sdk-table/ --port ${folderPort} --strictPort --bypass-lock`,
			port: folderPort,
			reuseExistingServer: false,
			timeout: 60_000,
		},
	],
})
