import { defineConfig } from 'vite-plus'

// The standalone modules for a page without a bundler. `vp build` writes one,
// `vp build --mode reference` the other; `vp pack` writes the entries for a
// bundler. Both write to `dist`, which the docs and a CDN link name.
const standalone = [
	'dist/table.js',
	'dist/table-licenses.md',
	'dist/table-reference.js',
	'dist/table-reference-licenses.md',
]

export default defineConfig(({ command, mode }) => {
	const reference = mode === 'reference'
	const name = reference ? 'table-reference' : 'table'
	return {
		// `vp pack` cleans `dist` but for the standalone modules, and `vp build`
		// writes only its own files, so the builds run in any order.
		pack: { clean: ['dist/*', ...standalone.map((file) => `!${file}`)] },
		build: {
			emptyOutDir: false,
			license: { fileName: `${name}-licenses.md` },
			lib: {
				entry: reference ? 'src/reference-browser.ts' : 'src/browser.ts',
				formats: ['es'],
				fileName: () => `${name}.js`,
			},
			// A library build in the `es` format keeps its whitespace for the
			// bundler of an app; these files go to a page as they are.
			rolldownOptions: { output: { minify: true } },
		},
		define: command === 'build' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
		test: { name: 'web', environment: 'jsdom', include: ['src/**/*.test.ts'] },
	}
})
