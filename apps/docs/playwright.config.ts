import process from 'node:process'
import { defineConfig, devices } from '@playwright/test'

// Some tests intercept source modules, so they must not reuse a built docs preview.
const port = 5186

export default defineConfig({
	testDir: './e2e',
	timeout: 60_000,
	forbidOnly: !!process.env.CI,
	reporter: 'list',
	use: {
		baseURL: `http://localhost:${port}`,
		trace: 'on-first-retry',
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		// The proofs of the formulas in two more browsers, on request: they need
		// `playwright install firefox webkit`, which the setup does not run.
		...(process.env.PROOF_BROWSERS
			? [
					{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
					{ name: 'webkit', use: { ...devices['Desktop Safari'] } },
				].map((project) => ({ ...project, testMatch: 'formula-proofs.spec.ts' }))
			: []),
	],
	webServer: {
		command: `pnpm exec vp dev --port ${port} --strictPort`,
		port,
		reuseExistingServer: false,
	},
})
