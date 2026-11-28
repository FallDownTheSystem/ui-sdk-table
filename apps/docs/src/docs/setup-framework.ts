import { computed, shallowRef } from 'vue'
import { frameworkChoices } from './nav'

export { frameworkChoices }
type Framework = (typeof frameworkChoices)[number]['id']
const key = 'ui-sdk-table:setup-framework'
const isFramework = (id: unknown): id is Framework =>
	frameworkChoices.some((choice) => choice.id === id)

function initialFramework(): Framework {
	try {
		const saved = localStorage.getItem(key)
		if (isFramework(saved)) return saved
	} catch {
		// The selector still works when the browser blocks storage.
	}
	return 'vue'
}

export const setupFramework = shallowRef<Framework>(initialFramework())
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
