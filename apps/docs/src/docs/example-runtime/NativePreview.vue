<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const runtimes = {
	vue: () => import('./vue'),
	react: () => import('./react'),
	svelte: () => import('./svelte'),
	solid: () => import('./solid'),
	angular: () => import('./angular'),
	'web-components': () => import('./web'),
}
const props = defineProps<{
	framework: keyof typeof runtimes
	load: () => Promise<{ default: unknown }>
}>()
const host = useTemplateRef<HTMLDivElement>('host')
const error = ref('')
let active = true
let dispose: (() => void) | void
onMounted(async () => {
	try {
		const [runtime, example] = await Promise.all([runtimes[props.framework](), props.load()])
		if (active && host.value) dispose = runtime.mount(host.value, example.default)
	} catch (cause) {
		if (active) error.value = cause instanceof Error ? cause.message : String(cause)
	}
})
onBeforeUnmount(() => {
	active = false
	dispose?.()
})
</script>

<template>
	<div v-if="error" class="example-preview" role="alert">
		Could not open this preview: {{ error }}
	</div>
	<div v-else ref="host" class="example-preview" :data-preview-framework="framework" />
</template>
