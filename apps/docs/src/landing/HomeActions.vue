<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { nextTick, ref, useTemplateRef } from 'vue'
import { installPrompt } from './install-prompt'
import { pageHref } from '../page'
defineProps<{ final?: boolean }>()
const status = ref('')
const manual = ref(false)
const field = useTemplateRef('field')
async function copy() {
	try {
		await navigator.clipboard.writeText(installPrompt.value)
		manual.value = false
		status.value = 'Prompt copied. Paste it into your coding agent.'
	} catch {
		manual.value = true
		status.value = 'Clipboard unavailable. Copy the selected prompt.'
		await nextTick()
		field.value?.focus()
		field.value?.select()
	}
}
</script>
<template>
	<div class="home-actions" :data-final="final || undefined">
		<a :href="pageHref(final ? 'sink' : 'introduction')">{{
			final ? 'Browse Components' : 'Read the Docs'
		}}</a>
		<Button @click="copy">Copy Prompt</Button>
		<p role="status" class="copy-status">{{ status }}</p>
		<textarea
			v-if="manual"
			ref="field"
			readonly
			:value="installPrompt"
			aria-label="Setup prompt"
			rows="7"
		/>
	</div>
</template>
