<script setup lang="ts">
import DocHeader from './DocHeader.vue'
import DocFooter from './DocFooter.vue'
import DocIcon from './DocIcon.vue'
import type { DocView } from 'virtual:docs'
import { defineAsyncComponent, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'
import { setupFramework } from './setup-framework'
import { menuOf, pageHref, sectionOf } from '../page'

const DocReferenceSource = defineAsyncComponent(() => import('./DocReferenceSource.vue'))
import DocExample from './DocExample.vue'
import DocProse from './DocProse.vue'
import DocOutline from './DocOutline.vue'
import DocPageList from './DocPageList.vue'

const props = defineProps<{ doc: DocView }>()
const sections = props.doc.headings.filter((heading) => heading.level === 2)
// Previous and Next stay in the section of the page, as its sidebar does.
const order = menuOf(sectionOf(props.doc.id)).flatMap((group) => group.pages)
const at = order.findIndex((page) => page.id === props.doc.id)
const previous = order[at - 1]
const next = order[at + 1]

const desktop = matchMedia('(min-width: 64rem)')
const wide = shallowRef(desktop.matches)
const resize = () => {
	wide.value = desktop.matches
}
const fragment = shallowRef(location.hash.slice(1))
const followHash = () => {
	fragment.value = location.hash.slice(1)
}

const layout = useTemplateRef('layout')
let observer: ResizeObserver | undefined
let frame = 0
let targets: HTMLElement[] = []
const trackSection = () => {
	if (frame) return
	frame = requestAnimationFrame(() => {
		frame = 0
		// A visible footer shortens the rails. Otherwise the sticky lists slide under the header.
		if (wide.value && layout.value) {
			const below = Math.max(0, window.innerHeight - layout.value.getBoundingClientRect().bottom)
			layout.value.style.setProperty('--rail-bottom', `${below}px`)
		}
		const top = (document.querySelector('.doc-header')?.getBoundingClientRect().bottom ?? 0) + 17
		fragment.value =
			targets.findLast((heading) => heading.getBoundingClientRect().top <= top)?.id ?? ''
	})
}
onMounted(() => {
	targets = props.doc.headings.flatMap(({ id }) => document.getElementById(id) ?? [])
	observer = new ResizeObserver(trackSection)
	if (layout.value) observer.observe(layout.value)
	window.addEventListener('resize', trackSection)
	window.addEventListener('scroll', trackSection, { passive: true })
	desktop.addEventListener('change', resize)
	window.addEventListener('hashchange', followHash)
	document.title = `${props.doc.title} · ui-sdk-table`
	// The browser looked for the fragment before the Markdown was mounted.
	if (fragment.value) document.getElementById(fragment.value)?.scrollIntoView()
})
onBeforeUnmount(() => {
	observer?.disconnect()
	cancelAnimationFrame(frame)
	window.removeEventListener('resize', trackSection)
	window.removeEventListener('scroll', trackSection)
	desktop.removeEventListener('change', resize)
	window.removeEventListener('hashchange', followHash)
})
</script>

<template>
	<DocHeader :doc="doc" :desktop="wide" />
	<div ref="layout" class="docs">
		<div v-if="wide" class="sidebar-frame">
			<DocPageList class="sidebar" :current="doc.id" :headings="sections" :active="fragment" />
		</div>
		<div class="doc">
			<main id="doc-content" tabindex="-1">
				<article :aria-label="doc.title">
					<nav v-if="previous || next" class="title-pager" aria-label="Adjacent pages">
						<a
							v-if="previous"
							:href="pageHref(previous.id)"
							:aria-label="`Previous: ${previous.title}`"
							rel="prev"
							><DocIcon name="back"
						/></a>
						<a v-if="next" :href="pageHref(next.id)" :aria-label="`Next: ${next.title}`" rel="next"
							><DocIcon name="next"
						/></a>
					</nav>
					<template v-for="(segment, index) in doc.segments" :key="index">
						<template v-if="'html' in segment">
							<DocProse
								v-if="!segment.framework || segment.framework === setupFramework"
								:html="segment.html"
							/>
						</template>
						<DocExample v-else :example="segment.example" />
					</template>
					<DocReferenceSource v-if="doc.id === 'reference-implementation'" />
				</article>
				<nav class="pager" aria-label="Previous and next">
					<a v-if="previous" class="previous" :href="pageHref(previous.id)" rel="prev">
						<span class="pager-hint">Previous</span>{{ previous.title }}
					</a>
					<a v-if="next" class="next" :href="pageHref(next.id)" rel="next">
						<span class="pager-hint">Next</span>{{ next.title }}
					</a>
				</nav>
			</main>
		</div>
		<aside class="toc-frame" aria-label="Page resources">
			<DocOutline class="toc" :doc="doc" :fragment="fragment" />
		</aside>
	</div>
	<DocFooter />
</template>
