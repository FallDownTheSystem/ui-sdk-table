import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vite-plus/test'
import NativePreview from './NativePreview.vue'

test('a preview that unmounts before its import resolves never starts the example', async () => {
	const example = vi.fn<(host: HTMLElement) => void>()
	const loading = Promise.withResolvers<{ default: typeof example }>()
	const wrapper = mount(NativePreview, {
		props: { framework: 'web-components', load: () => loading.promise },
	})
	wrapper.unmount()
	loading.resolve({ default: example })
	await vi.dynamicImportSettled()
	expect(example).not.toHaveBeenCalled()
})

test('a mounted web example disposes its external subscriptions when the preview closes', async () => {
	const dispose = vi.fn<() => void>()
	const example = vi.fn<(host: HTMLElement) => () => void>(() => dispose)
	const wrapper = mount(NativePreview, {
		props: { framework: 'web-components', load: () => Promise.resolve({ default: example }) },
	})
	await vi.waitFor(() => expect(example).toHaveBeenCalledWith(wrapper.element))
	wrapper.unmount()
	expect(dispose).toHaveBeenCalledOnce()
})
