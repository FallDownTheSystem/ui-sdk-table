<script setup lang="ts">
import { onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import DocCopy from './DocCopy.vue'
import DocSetup from './DocSetup.vue'

const props = defineProps<{ html: string }>()
const prose = useTemplateRef('prose')
const targets = shallowRef<HTMLElement[]>([])
const setupTargets = shallowRef<HTMLElement[]>([])
function collect() {
	setupTargets.value = Array.from(
		prose.value?.querySelectorAll<HTMLElement>('[data-setup-target]') ?? [],
	)
	targets.value = Array.from(prose.value?.querySelectorAll<HTMLElement>('[data-copy-target]') ?? [])
}
function source(target: HTMLElement) {
	return target.closest('[data-code-frame]')?.querySelector('pre code')?.textContent ?? ''
}
onMounted(collect)
watch(() => props.html, collect, { flush: 'post' })
</script>

<template>
	<!-- HTML comes only from the project's Markdown at build time. -->
	<!-- eslint-disable-next-line vue/no-v-html -->
	<div ref="prose" class="prose" v-html="html" />
	<Teleport v-for="(target, index) in setupTargets" :key="`setup-${index}`" :to="target"
		><DocSetup :prompt="target.dataset.setupTarget === 'prompt'"
	/></Teleport>
	<Teleport v-for="(target, index) in targets" :key="index" :to="target">
		<DocCopy :prompt="!!target.closest('[data-prompt-bar]')" :source="() => source(target)" />
	</Teleport>
</template>
