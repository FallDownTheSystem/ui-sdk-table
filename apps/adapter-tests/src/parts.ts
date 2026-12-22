const examples = import.meta.glob(
	'../../docs/src/docs/framework-examples/{angular,react,solid,svelte}/table-components/parts.{ts,tsx,svelte}',
	{ import: 'default' },
)
const runtimes = {
	angular: () => import('../../docs/src/docs/example-runtime/angular'),
	react: () => import('../../docs/src/docs/example-runtime/react'),
	solid: () => import('../../docs/src/docs/example-runtime/solid'),
	svelte: () => import('../../docs/src/docs/example-runtime/svelte'),
}

const extensions = { angular: 'ts', react: 'tsx', solid: 'tsx', svelte: 'svelte' }

export async function mountParts(adapter: keyof typeof runtimes, host: HTMLElement) {
	const extension = extensions[adapter]
	const load =
		examples[
			`../../docs/src/docs/framework-examples/${adapter}/table-components/parts.${extension}`
		]
	if (!load) throw new Error(`Missing parts example for ${adapter}`)
	const [component, runtime] = await Promise.all([load(), runtimes[adapter]()])
	return runtime.mount(host, component)
}
