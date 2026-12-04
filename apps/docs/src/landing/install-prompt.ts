import { computed } from 'vue'
import { selectedFramework } from '../docs/setup-framework'
import introduction from '../docs/pages/introduction.md?raw'

const fence = /^```text prompt setup\r?\n([\s\S]*?)\r?\n```$/m.exec(introduction)
if (!fence?.[1])
	throw new Error('The Introduction must contain a text prompt fence for Copy Prompt.')
const template = fence[1].replaceAll('\r\n', '\n')
export const installPrompt = computed(() => {
	const fw = selectedFramework.value
	return template
		.split('\n\n')
		.map((block) => {
			if (block.startsWith('Inspect the project first.'))
				return `Use ${fw.name} and the project's existing package manager and lockfile. Install @ui-sdk/${fw.adapter} and @ui-sdk-table/${fw.adapter}${fw.id === 'web-components' ? ' when using a bundler' : ''}. If the project uses a different framework, ask before changing it.`
			if (block.startsWith('For plain HTML') && fw.id !== 'web-components') return ''
			return block
		})
		.filter(Boolean)
		.join('\n\n')
})
