import { Tabs } from '@ui-sdk/vue/tabs'
import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick } from 'vue'
import DocExample from '../DocExample.vue'
import { chooseFramework } from '../setup-framework'

test('switching the framework updates the source, disposes the previous preview and falls back to Vue', async () => {
	const pending = Promise.withResolvers<string>()
	const loadCode = vi
		.fn<() => Promise<string>>()
		.mockReturnValueOnce(pending.promise)
		.mockRejectedValueOnce(new Error('Offline'))
		.mockResolvedValue('<pre><code>Web source</code></pre>')
	const dispose = vi.fn<() => void>()
	const vue = defineComponent(() => () => h('span', 'Vue preview'))
	const web = (host: HTMLElement) => {
		host.textContent = 'Web preview'
		return dispose
	}
	// The test DOM has no ResizeObserver. The preview only uses it to recenter after a resize.
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			disconnect() {}
		},
	)
	chooseFramework('vue')
	const wrapper = mount(DocExample, {
		global: { stubs: { DocExamplePanel: { template: '<div><slot /></div>' } } },
		props: {
			example: {
				name: 'sample',
				caption: 'Try it.',
				file: 'sample.vue',
				code: '<pre><code>Vue source</code></pre>',
				component: vue,
				variants: {
					'web-components': {
						file: 'sample.ts',
						loadCode,
						load: () => Promise.resolve({ default: web }),
					},
				},
			},
		},
	})
	try {
		expect(wrapper.get('.example-preview').text()).toBe('Vue preview')
		chooseFramework('web-components')
		await vi.waitFor(() => expect(wrapper.get('.example-preview').text()).toBe('Web preview'))
		expect(loadCode).not.toHaveBeenCalled()
		wrapper.getComponent(Tabs).vm.$emit('update:value', 'code')
		await nextTick()
		expect(loadCode).toHaveBeenCalledOnce()
		expect(wrapper.get('[aria-label="Copy code"]').attributes('disabled')).toBeDefined()
		chooseFramework('react')
		await nextTick()
		pending.resolve('<pre><code>Outdated source</code></pre>')
		await pending.promise
		await nextTick()
		expect(dispose).toHaveBeenCalledOnce()
		// Without a React variant, the Vue example runs and says so.
		expect(wrapper.get('.example-preview').text()).toBe('Vue preview')
		expect(wrapper.get('[data-code-frame]').text()).toBe('Vue source')
		expect(wrapper.get('figcaption').text()).toBe('Vue example. Try it.')
		chooseFramework('vue')
		await nextTick()
		expect(wrapper.get('.example-preview').text()).toBe('Vue preview')
		expect(wrapper.get('[data-code-frame]').text()).toBe('Vue source')
		chooseFramework('web-components')
		await vi.waitFor(() => expect(wrapper.get('.example-code').text()).toContain('Could not load'))
		expect(wrapper.get('[aria-label="Copy code"]').attributes('disabled')).toBeDefined()
		wrapper.getComponent(Tabs).vm.$emit('update:value', 'preview')
		await nextTick()
		wrapper.getComponent(Tabs).vm.$emit('update:value', 'code')
		await vi.waitFor(() => expect(wrapper.get('[data-code-frame]').text()).toBe('Web source'))
		expect(wrapper.get('[aria-label="Copy code"]').attributes('disabled')).toBeUndefined()
	} finally {
		wrapper.unmount()
		chooseFramework('vue')
		vi.unstubAllGlobals()
	}
})
