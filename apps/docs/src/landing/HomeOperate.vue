<script setup lang="ts">
import { createAgent } from '@ui-sdk/vue/agent'
import { Button } from '@ui-sdk/vue/button'
import { Table } from '@ui-sdk-table/vue/reference'
import type { ColumnDef } from '@ui-sdk-table/vue'
import { nextTick, onBeforeUnmount, ref, useTemplateRef } from 'vue'

const rows = [
	{ id: 'folio', edition: 'Folio', paper: 'Linen', copies: 180 },
	{ id: 'atlas', edition: 'Atlas', paper: 'Kraft', copies: 600 },
	{ id: 'field', edition: 'Field notes', paper: 'Linen', copies: 420 },
	{ id: 'index', edition: 'Index', paper: 'Vellum', copies: 90 },
]
const columns: ColumnDef<(typeof rows)[number]>[] = [
	{ id: 'edition', header: 'Edition', sortable: true },
	{ id: 'paper', header: 'Paper', sortable: true },
	{ id: 'copies', header: 'Copies', sortable: true },
]
const name = 'Print inventory'
const request = 'Show the linen editions, put the largest print run first, and select Field notes.'
const steps = [
	{ action: 'setSearch', args: ['Linen'] },
	{ action: 'sortBy', args: ['copies', 'desc'] },
	{ action: 'select', args: ['field'] },
]
const agent = createAgent()
const entries = ref<string[]>([])
const status = ref('Press Send and watch the table')
const running = ref(false)
const revision = ref(0)
const log = useTemplateRef('log')
let live = true
onBeforeUnmount(() => {
	live = false
})
async function record(line: string) {
	entries.value.push(line)
	await nextTick()
	if (log.value) log.value.scrollTop = log.value.scrollHeight
}
async function send() {
	if (running.value) return
	if (entries.value.length) {
		revision.value++
		entries.value = []
		status.value = 'Press Send and watch the table'
		return
	}
	running.value = true
	try {
		const found = agent.snapshot().find((component) => component.label === name)
		if (!found) throw new Error('The named table is not available.')
		await record(`agent.snapshot() → ${found.component} “${found.label}”`)
		for (const step of steps) {
			if (!live) return
			status.value = `Running ${step.action}`
			const result = await agent.act({ steps: [{ ref: name, ...step }] })
			if (!result.ok) throw new Error(result.error?.message ?? 'The table refused the action.')
			await record(
				`agent.act → ${step.action}(${step.args.map((arg) => JSON.stringify(arg)).join(', ')})`,
			)
			if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
				await new Promise((resolve) => setTimeout(resolve, 360))
		}
		status.value = 'Done. Field notes is selected.'
	} catch (error) {
		status.value = error instanceof Error ? error.message : 'The table refused the action.'
	} finally {
		running.value = false
	}
}
</script>

<template>
	<section class="home-poster operate" aria-label="Operate a table with an agent">
		<div class="operate-layout">
			<div class="conversation">
				<div class="panel-title">Agent</div>
				<div ref="log" class="transcript" aria-live="polite">
					<p v-if="!entries.length">
						Send the message below and watch the agent read and operate the table.
					</p>
					<template v-else
						><p class="user-message">{{ request }}</p>
						<code v-for="line in entries" :key="line">→ {{ line }}</code></template
					>
				</div>
				<p role="status" class="status">{{ status }}</p>
				<div class="composer">
					<p>{{ request }}</p>
					<div>
						<Button :disabled="running" @click="send">{{
							running ? 'Working' : entries.length ? 'Reset' : 'Send'
						}}</Button>
					</div>
				</div>
			</div>
			<div class="operate-stage">
				<div class="inventory">
					<header><strong>Print inventory</strong><small>Studio / editions</small></header>
					<Table :key="revision" :aria-label="name" :rows :columns selection="multiple" />
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.operate {
	container-type: inline-size;
	background: var(--background);
	border: 1px solid var(--frame);
	padding: clamp(1rem, 3vw, 3rem);
	background-image:
		linear-gradient(
			to right,
			color-mix(in oklab, var(--foreground) 4%, transparent) 1px,
			transparent 1px
		),
		linear-gradient(
			to bottom,
			color-mix(in oklab, var(--foreground) 4%, transparent) 1px,
			transparent 1px
		);
	background-size: 24px 24px;
}
.operate-layout {
	position: relative;
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
	border: 1px solid var(--foreground);
	background: var(--background);
}
.conversation {
	display: flex;
	min-width: 0;
	flex-direction: column;
	height: 34rem;
	border-inline-end: 1px solid var(--foreground);
}
.panel-title,
.inventory small,
.status {
	font: 10px/1.5 var(--font-mono);
	text-transform: uppercase;
	letter-spacing: 0.06em;
	color: var(--muted-foreground);
}
.panel-title {
	height: 3.25rem;
	display: flex;
	align-items: center;
	padding-inline: 1rem;
	border-bottom: 1px solid var(--border);
}
.transcript {
	display: flex;
	flex: 1;
	flex-direction: column;
	gap: 0.75rem;
	overflow: auto;
	padding: 1rem;
	font-size: 14px;
	color: var(--subtle);
}
.transcript > :first-child {
	margin-top: auto;
}
.transcript code {
	font: 11.5px/1.55 var(--font-mono);
	padding-inline-start: 12px;
	border-inline-start: 2px solid var(--blue);
	overflow-wrap: anywhere;
	color: var(--foreground);
}
.user-message,
.composer {
	background: var(--foreground);
	color: var(--background);
	font-size: 15px;
	line-height: 1.45;
}
.user-message {
	margin-inline-start: 1.5rem;
	padding: 0.625rem 0.875rem;
}
.composer {
	margin: 0.75rem;
}
.composer p {
	min-height: 4.5rem;
	margin: 0;
	padding: 1rem;
}
.composer div {
	display: flex;
	justify-content: flex-end;
	padding: 0.5rem;
	border-top: 1px solid color-mix(in oklab, var(--background) 25%, transparent);
}
.composer button {
	border: 0;
	height: 2.25rem;
	padding-inline: 1rem;
	background: var(--blue-solid);
	color: white;
	text-transform: uppercase;
	font: 12px var(--font-mono);
	letter-spacing: 0.06em;
	cursor: pointer;
}
.composer button:hover {
	background: var(--blue-solid-hover);
}
.composer button:disabled {
	opacity: 0.5;
}
.status {
	margin: 0;
	padding-inline: 0.75rem;
}
.operate-stage {
	display: grid;
	place-items: center;
	min-width: 0;
	padding: 2.5rem;
	background-image: radial-gradient(
		circle,
		color-mix(in oklab, var(--foreground) 4.5%, transparent) 1px,
		transparent 1.5px
	);
	background-size: 16px 16px;
}
.inventory {
	width: 100%;
	max-width: 28rem;
	overflow: auto;
	padding: clamp(0.75rem, 3cqi, 2rem);
	border: 1px solid var(--foreground);
	background: var(--background);
}
.inventory header {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 1rem;
	margin-bottom: 1.5rem;
}
.inventory strong {
	font-size: 18px;
	font-weight: 500;
	letter-spacing: -0.02em;
}
.inventory :deep(table) {
	width: 100%;
	border-collapse: collapse;
	font-size: 14px;
	text-align: start;
}
.inventory :deep(:is(th, td)) {
	text-align: start;
	padding: 0.625rem 0.25rem;
	border-bottom: 1px solid var(--border);
}
.inventory :deep(th button) {
	border: 0;
	background: transparent;
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.inventory :deep([aria-sort='descending'] button)::after {
	content: ' ↓';
}
.inventory :deep([aria-selected='true']) {
	background: var(--foreground);
	color: var(--background);
}
@container (max-width:56rem) {
	.operate-layout {
		display: flex;
		flex-direction: column-reverse;
		border: 0;
		background: transparent;
		gap: 0.5rem;
	}
	.conversation {
		height: auto;
		border: 0;
	}
	.panel-title,
	.transcript {
		display: none;
	}
	.operate-stage {
		padding: 1rem;
	}
	.composer {
		margin: 0;
	}
	.status {
		padding: 0.375rem 0;
	}
}
@container (max-width:36rem) {
	.operate-stage {
		padding: 0;
		background: none;
	}
	.inventory header {
		display: block;
	}
	.inventory small {
		display: block;
		margin-top: 0.5rem;
	}
}
</style>
