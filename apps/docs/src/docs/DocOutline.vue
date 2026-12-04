<script setup lang="ts">
import type { DocView } from 'virtual:docs'
import DocIcon from './DocIcon.vue'
import { markdownAddress } from '../address'
import { siteHref } from '../page'
import { setupFramework } from './setup-framework'

function scrollToTop() {
	window.scrollTo({
		top: 0,
		behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
	})
}

defineProps<{ doc: DocView; fragment: string }>()
</script>

<template>
	<nav class="outline" aria-label="On this page">
		<p v-if="doc.headings.length > 1" class="toc-title">On this page</p>
		<ul v-if="doc.headings.length > 1">
			<li v-for="heading in doc.headings" :key="heading.id" :data-level="heading.level">
				<a
					:href="`#${heading.id}`"
					:aria-current="(fragment || doc.headings[0]?.id) === heading.id ? 'location' : undefined"
				>
					{{ heading.text }}
				</a>
			</li>
		</ul>
		<div class="outline-actions">
			<a :href="siteHref(markdownAddress(doc, setupFramework))" target="_blank" rel="noreferrer"
				><DocIcon name="external" />Open as Markdown</a
			>
			<button v-if="doc.headings.length > 1" type="button" @click="scrollToTop">
				<DocIcon name="top" />Scroll to top
			</button>
		</div>
	</nav>
</template>
