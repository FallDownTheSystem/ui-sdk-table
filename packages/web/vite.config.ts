import { defineConfig } from 'vite-plus'

export default defineConfig(({ command, mode }) => {
	const reference = mode === 'reference'
	const name = reference ? 'table-reference' : 'table'
	return {
		build: {
			// `vp pack` empties `dist` and writes the entries for a bundler there
			// first; the standalone modules go beside them.
			emptyOutDir: false,
			license: { fileName: `${name}-licenses.md` },
			lib: {
				entry: reference ? 'src/reference-browser.ts' : 'src/browser.ts',
				formats: ['es'],
				fileName: () => `${name}.js`,
			},
		},
		define: command === 'build' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
		test: { name: 'web', environment: 'jsdom', include: ['src/**/*.test.ts'] },
	}
})
