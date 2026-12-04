<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from '@ui-sdk/vue/popover'
import { Tabs, TabsList, TabsTab } from '@ui-sdk/vue/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/vue/tooltip'
import type { DocExample } from 'virtual:docs'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import DocCopy from './DocCopy.vue'
import DocIcon from './DocIcon.vue'
import DocExamplePanel from './DocExamplePanel.vue'
import NativePreview from './example-runtime/NativePreview.vue'
import { frameworkChoices, setupFramework } from './setup-framework'

const props = defineProps<{ example: DocExample }>()
const chosen = computed(() => frameworkChoices.find(({ id }) => id === setupFramework.value))
// An example written only in Vue runs in Vue for every framework, and says so in its caption.
const framework = computed(() =>
	chosen.value && (chosen.value.id === 'vue' || props.example.variants[chosen.value.id])
		? chosen.value
		: undefined,
)
const id = computed(() => framework.value?.id ?? 'vue')
const name = computed(() => framework.value?.name ?? 'Vue')
const variant = computed(() => (id.value === 'vue' ? undefined : props.example.variants[id.value]))
const listing = computed(() => (id.value === 'vue' ? props.example : variant.value))
const tab = ref('preview')
const nativeCode = ref<string>()
const failed = ref(false)
const shownCode = computed(() => (id.value === 'vue' ? props.example.code : nativeCode.value))
watch([variant, tab], async ([current, panel], [previous], onCleanup) => {
	if (current !== previous) {
		nativeCode.value = undefined
		failed.value = false
	}
	if (!current || panel !== 'code' || nativeCode.value !== undefined) return
	let active = true
	onCleanup(() => {
		active = false
	})
	failed.value = false
	try {
		const html = await current.loadCode()
		if (active) nativeCode.value = html
	} catch {
		if (active) failed.value = true
	}
})
const run = ref(0)
const code = useTemplateRef('code')

// A preview is centered. Once a person touches it, it stays where it is, so an
// example that grows or shrinks never moves under the pointer. A new width
// centers it again.
const figure = useTemplateRef('figure')
function pin(event: Event) {
	const preview = (event.target as Element).closest<HTMLElement>('.example-preview')
	// The first child that renders: an example may start with a `<style>` element, which has no box.
	const content = [...(preview?.children ?? [])].find((child) => child.getClientRects().length > 0)
	if (!preview || !content || preview.style.paddingBlockStart) return
	const top = content.getBoundingClientRect().top - preview.getBoundingClientRect().top
	preview.style.paddingBlockStart = `${top - preview.clientTop}px`
	preview.style.justifyContent = 'flex-start'
}
let resize: ResizeObserver | undefined
onMounted(() => {
	let width = 0
	resize = new ResizeObserver(([entry]) => {
		const next = entry?.contentRect.width ?? 0
		if (next === width) return
		width = next
		for (const preview of figure.value?.querySelectorAll<HTMLElement>('.example-preview') ?? []) {
			preview.style.paddingBlockStart = ''
			preview.style.justifyContent = ''
		}
	})
	if (figure.value) resize.observe(figure.value)
})
onBeforeUnmount(() => resize?.disconnect())
const source = () => code.value?.querySelector('pre code')?.textContent ?? ''
</script>

<template>
	<figure
		ref="figure"
		class="example"
		:data-example="example.name"
		@pointerdown.capture="pin"
		@keydown.capture="pin"
		@focusin.capture="pin"
	>
		<Tabs v-model:value="tab" class="example-frame">
			<div class="example-bar">
				<TabsList :aria-label="`Example ${listing?.file}`">
					<TabsTab value="preview">Preview</TabsTab>
					<TabsTab value="code">Code</TabsTab>
				</TabsList>
				<template v-if="tab === 'code'">
					<span class="example-file"
						><DocIcon name="file" :size="14" /> <span>{{ listing?.file }}</span></span
					>
					<DocCopy v-if="shownCode !== undefined" :key="id" :source="source" />
					<Button v-else disabled type="button" class="doc-tool" aria-label="Copy code"
						><DocIcon name="copy" :size="14"
					/></Button>
				</template>
				<Tooltip v-else>
					<TooltipTrigger class="doc-tool example-reset" aria-label="Reset preview" @click="run++"
						><DocIcon name="reset" :size="14"
					/></TooltipTrigger>
					<TooltipContent class="example-tooltip" :side-offset="6">Reset preview</TooltipContent>
				</Tooltip>
			</div>
			<div class="example-panels">
				<DocExamplePanel value="preview" class="example-stage">
					<div v-if="id === 'vue'" class="example-preview">
						<component :is="example.component" :key="run" />
					</div>
					<NativePreview
						v-else-if="variant"
						:key="`${example.name}:${id}:${run}`"
						:framework="id"
						:load="variant.load"
					/>
					<Popover>
						<PopoverTrigger class="doc-tool example-help" aria-label="About these examples"
							><DocIcon name="help" :size="14"
						/></PopoverTrigger>
						<PopoverContent class="example-note" side="top" align="end" :side-offset="6">
							<PopoverTitle>Just the essentials</PopoverTitle>
							<PopoverDescription
								><code>@ui-sdk-table/{{ framework?.adapter ?? 'vue' }}</code> handles behavior, not
								looks. These examples add just enough CSS to show how each table
								works.</PopoverDescription
							>
						</PopoverContent>
					</Popover>
				</DocExamplePanel>
				<DocExamplePanel value="code" class="example-code">
					<!-- Highlighted at build time from the file that runs in Preview. -->
					<!-- eslint-disable-next-line vue/no-v-html -->
					<div v-if="shownCode !== undefined" ref="code" data-code-frame v-html="shownCode" />
					<p v-else-if="tab === 'code'" role="status">
						{{
							failed ? 'Could not load the source. Open Code again to retry.' : 'Loading source…'
						}}
					</p>
				</DocExamplePanel>
			</div>
		</Tabs>
		<figcaption><strong>{{ name }} example.</strong> {{ example.caption }}</figcaption>
	</figure>
</template>
