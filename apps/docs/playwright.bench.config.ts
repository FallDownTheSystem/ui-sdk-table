import { defineConfig, devices } from '@playwright/test'

// The render benchmark measures the production build: the development builds
// of React, Vue, Svelte and Solid check more than a person's browser runs, and
// not by the same amount. One worker, so no other page takes the processor.
const port = 5187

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
		command: `pnpm exec vp build --outDir dist/bench && pnpm exec vp preview --outDir dist/bench --port ${port} --strictPort`,
		port,
		reuseExistingServer: false,
		timeout: 180_000,
	},
})
