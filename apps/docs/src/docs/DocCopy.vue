<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { computed, onBeforeUnmount, ref } from 'vue'
import DocIcon from './DocIcon.vue'

const props = defineProps<{ prompt?: boolean; source: () => string }>()
const status = ref('')
const label = computed(() => status.value || (props.prompt ? 'Copy Prompt' : 'Copy code'))
let timer: ReturnType<typeof setTimeout> | undefined
async function copy() {
	try {
		await navigator.clipboard.writeText(props.source())
		status.value = 'Copied'
	} catch {
		status.value = 'Copy failed. Select the text to copy it.'
	}
	clearTimeout(timer)
	timer = setTimeout(() => {
		status.value = ''
	}, 1500)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
	<Button
		type="button"
		class="doc-tool"
		:class="{ 'prompt-copy': prompt }"
		:aria-label="label"
		@click="copy"
	>
		<span v-if="prompt" class="prompt-label"
			><span :aria-hidden="true">Copy Prompt</span
			><span v-if="status">{{ status === 'Copied' ? status : 'Try again' }}</span></span
		>
		<DocIcon v-else :name="status === 'Copied' ? 'check' : 'copy'" :size="14" />
	</Button>
	<span class="copy-status" role="status">{{ status }}</span>
</template>
