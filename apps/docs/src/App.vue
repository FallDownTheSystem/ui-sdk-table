<script setup lang="ts">
import { defineAsyncComponent, type Component } from 'vue'
import type { DocView } from 'virtual:docs'
import DocBrand from './docs/DocBrand.vue'
import { currentPage, pageHref, pages } from './page'

defineProps<{
	/** The component of the page in view, for the sink and the test pages. */
	page?: Component
	/** The page of the docs in view. */
	doc?: DocView
}>()

// Loading the docs shell on test pages would also apply its navigation stylesheet there.
const DocsShell = defineAsyncComponent(() => import('./docs/DocsShell.vue'))
const kind = pages[currentPage]?.kind
const REPOSITORY = 'https://github.com/FallDownTheSystem/ui-sdk-table'
</script>

<template>
	<nav v-if="!doc && kind !== 'landing'" class="pages" aria-label="Site">
		<DocBrand />
		<a :href="pageHref('introduction')">Docs</a>
		<a :href="pageHref('sink')" :aria-current="kind === 'sink' ? 'page' : undefined">Sink</a>
		<a class="repository" :href="REPOSITORY">GitHub</a>
	</nav>
	<DocsShell v-if="doc" :doc="doc" />
	<component :is="page" v-else-if="page" />
</template>
