import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

// The docs site on a static host: the build of `pnpm docs:build` (`--base ./`),
// served by `vp preview`, which answers `x` with `x.html` and `x/` with
// `x/index.html`, as GitHub Pages and the Cloudflare assets do. The dev server
// answers every address with one `index.html`, so it cannot show that a
// reload of an address works.
const port = 5188

export default defineConfig({
	testDir: './e2e',
	testMatch: 'static.host.ts',
	timeout: 60_000,
	forbidOnly: !!process.env.CI,
	reporter: 'list',
	use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}` },
	webServer: {
		command: `pnpm exec vp build --base ./ --outDir dist/static && pnpm exec vp preview --outDir dist/static --port ${port} --strictPort`,
		port,
		reuseExistingServer: false,
		timeout: 240_000,
	},
})
