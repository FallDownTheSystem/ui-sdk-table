<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Tabs, TabsList, TabsTab, TabsPanel } from '@ui-sdk/vue/tabs'
import { Table } from '@ui-sdk-table/vue/reference'
import { onBeforeUnmount, ref } from 'vue'

const stages = ['Ask', 'Build', 'Component']
const titles = [
	'You ask your agent for a table.',
	'It builds one from behaviors.',
	'You get a new component, in your framework.',
]
const pieces = [
	{
		name: 'createRowModel',
		glyph: '≡ → ≡',
		body: 'Keep the rows in order when someone sorts a column.',
		code: 'const model = createRowModel<unknown>({\n  rows: () => options().rows ?? NO_ROWS,\n  columns: definitions,\n  // …\n})',
	},
	{
		name: 'createTableGrid',
		glyph: '[↑] [↓]',
		body: 'Move focus from one cell to the next with the arrow keys.',
		code: "const grid = createTableGrid(context, {\n  key: 'active',\n  rows: rowCount,\n  // …\n})",
	},
	{
		name: 'createSelection',
		glyph: '☐ → ☑',
		body: 'Remember which rows the reader picked.',
		code: "const selection = createSelection(context, {\n  key: 'selected',\n  set: (value, details) => change('selected', value, details),\n  // …\n})",
	},
	{
		name: 'createChange',
		glyph: '□ → ▪',
		body: 'Tell your app when the selection changes.',
		code: 'const change = createChange(context)',
	},
]
const people = [
	{ id: 'lin', name: 'Lin', team: 'Design', city: 'Tokyo' },
	{ id: 'ada', name: 'Ada', team: 'Product', city: 'Lagos' },
	{ id: 'bea', name: 'Bea', team: 'Support', city: 'Lima' },
]
const columns = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team' },
	{ id: 'city', header: 'City' },
]
const selected = ref<string[]>(['ada'])
const arraySource = (items: readonly Record<string, unknown>[]) => {
	const lines = items.map((item) =>
		Object.entries(item)
			.map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
			.join(', '),
	)
	return `[\n${lines.map((line) => `  { ${line} }`).join(',\n')}\n]`
}
const data = `const rows = ${arraySource(people)}\nconst columns = ${arraySource(columns)}`
const componentImport = (framework: string) =>
	`import { Table } from '@ui-sdk-table/${framework}/reference'`
const jsx = (framework: string) =>
	`${componentImport(framework)}\n\n${data}\n\nexport default function People() {\n  return (\n    <Table aria-label="People"\n      rows={rows} columns={columns}\n      selection="multiple" defaultSelected={['ada']} />\n  )\n}`
const endScript = '</' + 'script>'
const examples = [
	{ label: 'React', file: 'People.tsx', code: `'use client'\n\n${jsx('react')}` },
	{
		label: 'Vue',
		file: 'People.vue',
		code: `<script setup>\n${componentImport('vue')}\n\n${data}\n${endScript}\n\n<template>\n  <Table aria-label="People"\n    :rows="rows" :columns="columns"\n    selection="multiple" :default-selected="['ada']" />\n</template>`,
	},
	{
		label: 'Svelte',
		file: 'People.svelte',
		code: `<script>\n${componentImport('svelte')}\n\n${data}\n${endScript}\n\n<Table aria-label="People" {rows} {columns}\n  selection="multiple" defaultSelected={['ada']} />`,
	},
	{ label: 'Solid', file: 'People.tsx', code: jsx('solid') },
	{
		label: 'Angular',
		file: 'people.ts',
		code: `import { Component } from '@angular/core'\n${componentImport('angular')}\n\n${data}\n\n@Component({\n  selector: 'app-people',\n  imports: [Table],\n  template: \`\n    <table uiReferenceTable aria-label="People"\n      [rows]="rows" [columns]="columns"\n      selection="multiple" [defaultSelected]="['ada']"></table>\n  \`,\n})\nexport class People {\n  rows = rows\n  columns = columns\n}`,
	},
	{
		label: 'Web Components',
		file: 'index.html',
		code: `<script type="module">\nimport './table-reference.js'\n\n${data}\n\nconst grid = document.createElement('ui-reference-table')\ngrid.setAttribute('aria-label', 'People')\ngrid.selection = 'multiple'\ngrid.defaultSelected = ['ada']\ngrid.columns = columns\ngrid.rows = rows\ndocument.body.append(grid)\n${endScript}`,
	},
]
const phoneView = ref(0),
	progress = ref(4),
	highlight = ref<number | null>(null)
let timers: ReturnType<typeof setTimeout>[] = []
function clear() {
	timers.forEach(clearTimeout)
	timers = []
}
function choose(i: number) {
	clear()
	phoneView.value = i
	progress.value = 4
}
function send() {
	clear()
	progress.value = 0
	phoneView.value = 1
	const step = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400
	for (let i = 1; i <= 4; i++)
		timers.push(
			setTimeout(() => {
				progress.value = i
				if (i === 4) phoneView.value = 2
			}, i * step),
		)
}
onBeforeUnmount(clear)
</script>
<template>
	<section class="home-poster ask-poster" aria-label="Build a table from behaviors">
		<div class="ask-views" role="group" aria-label="Build steps">
			<Button
				v-for="(stage, i) in stages"
				:key="stage"
				:aria-pressed="phoneView === i"
				@click="choose(i)"
				>{{ i + 1 }} {{ stage }}</Button
			>
		</div>
		<ol class="ask-steps">
			<li v-for="(title, i) in titles" :key="title" :data-visible="phoneView === i || undefined">
				<span class="ask-number" aria-hidden="true">{{ i + 1 }}</span>
				<div class="ask-step">
					<h3>{{ title }}</h3>
					<div v-if="i === 0" class="ask-message">
						<p>Build a table of people. Let me sort by name and select multiple rows.</p>
						<div>
							<span aria-live="polite">{{
								progress < 4 ? 'Building…' : 'Press Send to try it'
							}}</span
							><Button @click="send">Send</Button>
						</div>
					</div>
					<div v-else-if="i === 1" class="ask-construction">
						<div class="ask-pieces" role="group" aria-label="Behaviors in the example">
							<Button
								v-for="(piece, index) in pieces"
								:key="piece.name"
								:aria-pressed="highlight === index"
								:data-lit="
									highlight === index || (progress === index + 1 && progress < 4) || undefined
								"
								@click="highlight = highlight === index ? null : index"
								@pointerenter="
									(e) => {
										if (e.pointerType === 'mouse') highlight = index
									}
								"
								@pointerleave="highlight = null"
								><b aria-hidden="true">{{ piece.glyph }}</b><code>{{ piece.name }}</code
								><span>{{ piece.body }}</span></Button
							>
						</div>
						<div class="ask-code behavior-code">
							<div>table.ts · excerpts</div>
							<pre><code v-for="index in [0,3,2,1]" :key="index" :data-lit="highlight===index || progress===index+1 && progress<4 || undefined">{{pieces[index]?.code}}</code></pre>
						</div>
					</div>
					<div v-else class="ask-result">
						<div class="ask-table">
							<h4>People</h4>
							<div class="home-island">
								<div class="sink-frame">
									<Table
										:rows="people"
										:columns="columns"
										selection="multiple"
										v-model:selected="selected"
										aria-label="People in the build example"
									/>
								</div>
							</div>
							<p role="status">{{ selected.length }} selected</p>
							<p>Focus a name and press Space to select its row.</p>
						</div>
						<Tabs default-value="React" class="ask-code framework-code"
							><TabsList aria-label="Example framework"
								><TabsTab v-for="example in examples" :key="example.label" :value="example.label">{{
									example.label
								}}</TabsTab></TabsList
							><TabsPanel
								keep-mounted
								v-for="example in examples"
								:key="example.label"
								:value="example.label"
								><p>{{ example.file }}</p>
								<pre><code>{{example.code}}</code></pre>
							</TabsPanel></Tabs
						>
					</div>
				</div>
			</li>
		</ol>
	</section>
</template>
<style scoped>
.ask-poster {
	background: var(--background);
	gap: 1.5rem;
}
.ask-poster::before {
	background-image:
		linear-gradient(to right, var(--line) 1px, transparent 1px),
		linear-gradient(to bottom, var(--line) 1px, transparent 1px);
	background-size: 24px 24px;
}
.ask-steps,
.ask-views {
	position: relative;
}
.ask-steps {
	list-style: none;
	padding: 0;
}
.ask-steps > li {
	display: none;
}
.ask-steps > li[data-visible] {
	display: block;
}
.ask-step {
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
}
.ask-step > h3 {
	font-size: 1.5rem;
	line-height: 1.2;
	font-weight: 450;
	letter-spacing: -0.035em;
}
.ask-number {
	display: none;
}
.ask-views {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	border: 1px solid var(--foreground);
}
.ask-views button {
	font: 11px var(--font-mono);
	text-transform: uppercase;
	letter-spacing: 0.06em;
	height: 2.5rem;
	padding: 0.15rem;
	border: 0;
	background: var(--background);
	color: var(--foreground);
}
.ask-views [aria-pressed='true'] {
	background: var(--foreground);
	color: var(--background);
}
.ask-message {
	max-width: 48rem;
	display: flex;
	flex-direction: column;
	background: var(--foreground);
	color: var(--background);
}
.ask-message > p {
	flex: 1;
	padding: 1.25rem;
	font-size: 1.125rem;
	line-height: 1.5;
	letter-spacing: -0.015em;
}
.ask-message > div {
	display: flex;
	gap: 1rem;
	align-items: center;
	justify-content: space-between;
	border-top: 1px solid currentColor;
	padding: 0.75rem 0.75rem 0.75rem 1.25rem;
	font: 11px var(--font-mono);
	text-transform: uppercase;
	letter-spacing: 0.06em;
}
.ask-message button {
	height: 2.75rem;
	padding: 0 1.25rem;
	border: 0;
	background: var(--blue-solid);
	color: white;
	font: 13px var(--font-mono);
	text-transform: uppercase;
}
.ask-message button:hover {
	background: var(--blue-solid-hover);
}
.ask-construction,
.ask-result {
	display: grid;
	min-width: 0;
	gap: 1rem;
}
.ask-pieces {
	display: grid;
	gap: 1px;
	background: var(--foreground);
	border: 1px solid var(--foreground);
}
.ask-pieces button {
	display: flex;
	flex-direction: column;
	align-items: start;
	gap: 0.375rem;
	padding: 1rem;
	text-align: start;
	border: 0;
	background: var(--background);
	color: var(--foreground);
}
.ask-pieces [data-lit] {
	box-shadow: inset 0 0 0 2px var(--blue);
}
.ask-pieces [data-lit] code {
	color: var(--blue);
}
.ask-pieces b {
	display: none;
}
.ask-pieces code {
	font: 15px var(--font-mono);
}
.ask-pieces span,
.ask-table p {
	font-size: 0.875rem;
	line-height: 1.5;
	color: var(--muted-foreground);
}
.ask-code,
.ask-table {
	min-width: 0;
	background: var(--background);
	border: 1px solid var(--foreground);
}
.behavior-code > div:first-child {
	padding: 0.75rem 1rem;
	font: 11px var(--font-mono);
	color: var(--muted-foreground);
}
.ask-code pre {
	padding: 1rem;
	overflow: auto;
	font: 13px/1.6 var(--font-mono);
	scrollbar-width: thin;
}
.behavior-code pre code {
	display: block;
	margin-bottom: 0.75rem;
}
.behavior-code [data-lit] {
	background: var(--blue-solid);
	color: white;
}
.framework-code {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	grid-template-rows: auto 1fr;
	align-content: start;
	color-scheme: dark;
	background: #0a0a0a;
	color: #fafafa;
}
.framework-code :deep([data-slot='tabs-list']) {
	display: flex;
	flex-wrap: wrap;
	border-bottom: 1px solid #444;
}
.framework-code :deep([role='tab']) {
	padding: 0 0.75rem;
	min-height: 2.5rem;
	border: 0;
	background: transparent;
	color: #bdbdbd;
	font: 11px var(--font-mono);
	letter-spacing: 0.06em;
	text-transform: uppercase;
	cursor: pointer;
}
.framework-code :deep([role='tab']:hover) {
	color: white;
}
.framework-code :deep([role='tab'][aria-selected='true']) {
	color: #0a0a0a;
	background: #fff;
}
.framework-code :deep([role='tab']:focus-visible) {
	outline-offset: -3px;
}
.framework-code :deep([role='tabpanel']) {
	grid-area: 2 / 1;
	overflow: visible;
}
/* Inactive panels size the shared grid track but stay out of focus and the accessibility tree. */
@layer ui-sdk {
	.framework-code :deep([role='tabpanel'][hidden]) {
		display: block !important;
		visibility: hidden;
	}
}
.framework-code p {
	padding: 0.75rem 1rem 0;
	color: #bdbdbd;
	font: 11px var(--font-mono);
}
.framework-code pre {
	margin: 0;
	tab-size: 2;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	overflow: visible;
}
@media (prefers-reduced-motion: no-preference) {
	.framework-code :deep([role='tab']) {
		transition:
			background-color 150ms,
			color 150ms;
	}
	.framework-code pre {
		animation: reveal-code 150ms ease-out;
	}
}
@keyframes reveal-code {
	from {
		opacity: 0.6;
	}
	to {
		opacity: 1;
	}
}
.ask-table {
	padding: 1.25rem;
	min-height: 18rem;
}
.ask-table h4 {
	margin: 0 0 1rem;
	font-size: 1.25rem;
	font-weight: 500;
}
.ask-table p {
	margin-top: 0.75rem;
}
.ask-steps .ask-step {
	min-height: 30rem;
}
.ask-message {
	flex: 1;
}
.behavior-code {
	display: none;
}
@container (min-width:40rem) {
	.ask-views {
		display: none;
	}
	.ask-steps > li,
	.ask-steps > li[data-visible] {
		position: relative;
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		gap: 2rem;
	}
	.ask-steps > li:not(:last-child)::before {
		content: '';
		position: absolute;
		inset-block: 2.5rem 0;
		left: 1.25rem;
		width: 1px;
		background: var(--foreground);
	}
	.ask-number {
		display: grid;
		place-items: center;
		height: 2.5rem;
		font: 11px var(--font-mono);
		background: var(--foreground);
		color: var(--background);
	}
	.ask-steps .ask-step {
		min-height: 0;
	}
	.ask-steps li:not(:last-child) .ask-step {
		padding-bottom: 4rem;
	}
	.ask-step > h3 {
		font-size: 2.25rem;
	}
	.ask-message > p {
		padding: 1.75rem;
		font-size: 1.5rem;
	}
	.ask-pieces {
		grid-template-columns: 1fr 1fr;
	}
	.ask-pieces b {
		display: grid;
		place-items: center;
		height: 5rem;
		width: 5rem;
		border: 1px dashed var(--frame);
		font: 1.25rem var(--font-mono);
		margin-bottom: 0.5rem;
	}
	.behavior-code {
		display: block;
	}
	.ask-result {
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
	}
	.behavior-code pre {
		max-height: 34rem;
	}
}
@container (min-width:64rem) {
	.ask-construction {
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: 1.5rem;
	}
	.ask-pieces {
		border: none;
		background: none;
		gap: 0.75rem;
	}
	.ask-pieces button {
		border: 1px solid var(--foreground);
		padding: 1.25rem;
	}
	.ask-pieces b {
		width: 7rem;
		height: 7rem;
	}
	.ask-result {
		gap: 1.5rem;
	}
	.ask-table {
		padding: 2.5rem;
	}
}
</style>
