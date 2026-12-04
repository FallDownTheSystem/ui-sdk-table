<script setup lang="ts">
import NativePreview from '../docs/example-runtime/NativePreview.vue'
import { renderFrameworks } from '../benchmark/render/frameworks'
import { ROW_COUNT, type RenderFramework } from '../benchmark/render/ids'

const props = defineProps<{ framework: RenderFramework }>()
const { title, runtime, load } = renderFrameworks[props.framework]
</script>

<template>
	<h1>Render, {{ title }}</h1>
	<p>
		{{ ROW_COUNT.toLocaleString('en') }} rows in the row window of the {{ title }} adapter. The
		render benchmark scrolls the frame, sorts by Score and edits a score here, with the same scene
		on each adapter.
	</p>
	<NativePreview :framework="runtime" :load="load" />
</template>
