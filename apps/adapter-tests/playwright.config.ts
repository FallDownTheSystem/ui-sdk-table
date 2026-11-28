import process from 'node:process'
import { defineConfig } from '@playwright/test'

export default defineConfig({
	testDir: './e2e',
	forbidOnly: !!process.env.CI,
	use: { browserName: 'chromium', baseURL: 'http://127.0.0.1:5183' },
	webServer: {
		command: 'pnpm dev',
		url: 'http://127.0.0.1:5183',
		reuseExistingServer: !process.env.CI,
	},
})
