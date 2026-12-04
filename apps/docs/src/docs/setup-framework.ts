import { computed, shallowRef } from 'vue'
import { defaultFramework, frameworkChoices } from './nav'

export { frameworkChoices }
type Framework = (typeof frameworkChoices)[number]['id']
const key = 'ui-sdk-table:setup-framework'
const isFramework = (id: unknown): id is Framework =>
	frameworkChoices.some((choice) => choice.id === id)

/** The framework that a person chose on an earlier visit, when the browser kept it. */
export function storedFramework(): Framework | undefined {
	try {
		const saved = localStorage.getItem(key)
		if (isFramework(saved)) return saved
	} catch {
		// The selector still works when the browser blocks storage.
	}
	return undefined
}

export const setupFramework = shallowRef<Framework>(storedFramework() ?? defaultFramework)
export const selectedFramework = computed(
	() =>
		frameworkChoices.find((choice) => choice.id === setupFramework.value) ?? frameworkChoices[1],
)
export function chooseFramework(id: unknown) {
	if (!isFramework(id)) return
	setupFramework.value = id
	try {
		localStorage.setItem(key, id)
	} catch {
		// The choice still applies on this page.
	}
}
