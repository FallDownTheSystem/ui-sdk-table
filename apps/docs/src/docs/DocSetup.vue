<script setup lang="ts">
import { computed, ref } from 'vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui-sdk/vue/select'
import DocCopy from './DocCopy.vue'
import DocIcon from './DocIcon.vue'
import { installPrompt } from '../landing/install-prompt'
import { frameworkChoices, selectedFramework, chooseFramework } from './setup-framework'

const props = defineProps<{ prompt: boolean }>()
const manager = ref('npm')
const managers = ['npm', 'pnpm', 'yarn', 'bun']
const text = computed(() =>
	props.prompt
		? installPrompt.value
		: `${manager.value} ${manager.value === 'npm' ? 'install' : 'add'} @ui-sdk-table/${selectedFramework.value.adapter}`,
)
</script>
<template>
	<div class="code-block setup-panel" data-code-frame>
		<div class="code-title setup-tools" :data-prompt-bar="prompt || undefined">
			<Select :value="selectedFramework.id" @value-change="chooseFramework"
				><SelectTrigger class="setup-choice" aria-label="Setup framework"
					><SelectValue /><DocIcon name="chevron" :size="14" /></SelectTrigger
				><SelectContent class="setup-options"
					><SelectItem v-for="choice in frameworkChoices" :key="choice.id" :value="choice.id">{{
						choice.name
					}}</SelectItem></SelectContent
				></Select
			>
			<Select v-if="!prompt" v-model="manager"
				><SelectTrigger class="setup-choice" aria-label="Package manager"
					><SelectValue /><DocIcon name="chevron" :size="14" /></SelectTrigger
				><SelectContent class="setup-options"
					><SelectItem v-for="item in managers" :key="item" :value="item">{{
						item
					}}</SelectItem></SelectContent
				></Select
			>
			<DocCopy :prompt="prompt" :source="() => text" />
		</div>
		<pre class="shiki"><code>{{text}}</code></pre>
	</div>
</template>
<style scoped>
.setup-panel pre {
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
.setup-tools {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	flex-wrap: wrap;
}
.setup-tools :deep(.doc-tool) {
	margin-inline-start: auto;
}
.setup-choice,
.setup-options {
	background: var(--muted);
	color: var(--foreground);
	border: 0;
	font: 500 0.875rem/1.4 var(--sans);
}
.setup-choice {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.45rem 0.65rem;
	cursor: pointer;
}
.setup-options {
	padding: 0.25rem;
	box-shadow: 0 0 0 1px var(--line);
}
.setup-options :deep([data-slot='select-item']) {
	padding: 0.4rem 0.65rem;
	cursor: pointer;
}
.setup-options :deep([data-highlighted]) {
	background: var(--background);
}
</style>
