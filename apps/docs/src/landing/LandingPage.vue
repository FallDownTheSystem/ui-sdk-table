<script setup lang="ts">
import { onMounted, onBeforeUnmount, shallowRef } from 'vue'
import DocHeader from '../docs/DocHeader.vue'
import DocFooter from '../docs/DocFooter.vue'
import HomeActions from './HomeActions.vue'
import { pageHref } from '../page'
import HomeBlueprint from './HomeBlueprint.vue'
import HomeStrip from './HomeStrip.vue'
import HomeAsk from './HomeAsk.vue'
import HomeOperate from './HomeOperate.vue'

document.title = 'UI SDK Table'
const desktop = matchMedia('(min-width:64rem)')
const wide = shallowRef(desktop.matches)
const resize = () => {
	wide.value = desktop.matches
}
onMounted(() => desktop.addEventListener('change', resize))
onBeforeUnmount(() => desktop.removeEventListener('change', resize))
const behaviors = [
	['createTableGrid', 'Move between cells with the arrow keys, with one Tab stop.'],
	['createTableRange', 'Select a block of cells with Shift or a pointer.'],
	['createCellEdit', 'Open a cell editor. Commit or cancel the change.'],
	['createColumnResize', 'Resize columns from their handles.'],
	['createColumnReorder', 'Move a column with the keyboard or a pointer.'],
	['createFillHandle', 'Extend a selection to fill adjacent cells.'],
	['createStepHistory', 'Undo an edit or redo it.'],
	['createRowWindow', 'Render the visible rows and a small buffer.'],
]
</script>
<template>
	<DocHeader :desktop="wide" />
	<main id="doc-content" class="home-main" tabindex="-1">
		<h1>A library of behaviors for agents to build and drive tables and data grids.</h1>
		<p class="home-notice">
			<strong>Independent project.</strong> UI SDK Table extends UI SDK. It is not affiliated with
			Vercel or the original UI SDK project.
		</p>
		<div class="home-intro">
			<section class="home-poster home-story" aria-label="Why table behaviors?">
				<h2 aria-label="Table flip">(╯°□°）╯︵ ┻━┻</h2>
				<div>
					<p>Say we give an agent a Table component. It can build a table. Makes sense, right?</p>
					<p>
						But what if, instead, we gave it the pieces that make up a table? Moving between cells
						(<code>createTableGrid</code>), selecting a range (<code>createTableRange</code>), and
						editing a value (<code>createCellEdit</code>).
					</p>
					<p>
						Now it can build a table, a spreadsheet, a file browser, or a new grid we haven’t
						thought of yet.
					</p>
					<p>That’s UI SDK Table.</p>
					<p>
						UI SDK supplies the interaction behaviors. UI SDK Table adds row and column logic and
						combines those behaviors for tables and data grids.
					</p>
					<p>New to UI SDK? <a href="https://ui-sdk.dev/docs">Read the UI SDK docs first.</a></p>
				</div>
			</section>
			<HomeActions /><HomeBlueprint />
		</div>
		<section class="home-section">
			<header>
				<h2>12 table behaviors</h2>
				<p>
					A behavior defines how an interaction works. For example, the range selection behavior
					keeps track of which cells are selected as you drag or press Shift and an arrow key.
				</p>
			</header>
			<div class="home-poster behavior-poster">
				<ul>
					<li v-for="([name, body], i) in behaviors" :key="name">
						<small aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</small
						><code>{{ name }}</code><span>{{ body }}</span>
					</li>
				</ul>
				<h3>These behaviors are the building blocks for your agent.</h3>
			</div>
		</section>
		<section class="home-section">
			<header>
				<h2>How do I use behaviors <br />to build tables?</h2>
				<p>
					You don’t have to. Ask your agent. It picks the behaviors it needs and puts them together
					in your framework.
				</p>
			</header>
			<HomeAsk />
		</section>
		<section class="home-section">
			<header>
				<h2>We built a table library <br />to get you started.</h2>
				<p>
					Every table uses the same behaviors. Use them in React, Vue, Svelte, Solid, and Web
					Components.
				</p>
			</header>
			<HomeStrip />
		</section>
		<section class="home-section">
			<header>
				<h2>Teach your agent to generate <br />tables from behaviors.</h2>
				<p>
					Add the UI SDK skill to your agent and give it the table docs. It can combine those
					behaviors into a grid for your own data.
				</p>
			</header>
			<HomeStrip build />
		</section>
		<section class="home-section">
			<header>
				<h2>74 agent actions</h2>
				<p>
					An action is a named operation an agent can call on a running table. For example,
					<code>selectCells</code> sets the same range you can select by hand, and
					<code>copyCells</code> reads its contents. Several actions can use one behavior.
				</p>
			</header>
			<HomeOperate />
		</section>
		<div class="home-ending">
			<section class="home-poster start-poster">
				<span aria-hidden="true">→</span><a :href="pageHref('installation')">Start building.</a>
			</section>
			<HomeActions final />
		</div>
	</main>
	<DocFooter />
</template>
