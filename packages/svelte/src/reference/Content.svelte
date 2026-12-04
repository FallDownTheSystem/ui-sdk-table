<script lang="ts" generics="Row">
	import { getContext, onDestroy, type Snippet } from 'svelte'
	import type { PrimitiveHandle } from '@ui-sdk/svelte/primitive'
	import { structureSnapshot, table } from 'ui-sdk-table-core'
	import { referencePresentationKeys, renderReference, type ReferenceOptions } from 'ui-sdk-table-core/reference'
	import Tree from './Tree.svelte'
	import type { ReferenceProps, ViewNode } from './types.js'

	let { source }: { source: ReferenceProps<Row> } = $props()
	const handle = getContext<PrimitiveHandle<typeof table>>(table)
	const snapshot = structureSnapshot(handle.instance)
	let version = $state.raw(snapshot())
	onDestroy(handle.instance.subscribe(() => {
		version = snapshot()
	}))

	// A part reads options like `stickyHeader` and `editable` through the api,
	// and the core delivers them as no state, so a part whose props hold the same
	// values does not hear them. A change of one of them gives every part its
	// attributes again (`Tree`). New `rows` come with every edit, and the core
	// tells the parts of them through its `revision`.
	const presentationKeys = referencePresentationKeys.filter((key) => key !== 'rows')
	let seen: readonly unknown[] = []
	let changes = 0
	const presentation = $derived.by(() => {
		const next = presentationKeys.map((key) => source[key])
		if (next.some((value, i) => !Object.is(value, seen[i]))) changes++
		seen = next
		return changes
	})

	const content = $derived.by(() => {
		void version
		const slots: Record<string, (argument: unknown) => ViewNode> = {}
		for (const [name, snippet] of Object.entries(source.snippets ?? {})) {
			if (typeof snippet === 'function') {
				slots[name] = (argument) => ({ kind: 'snippet', snippet: snippet as Snippet<[unknown]>, argument })
			}
		}
		const { rowAttrs, cellAttrs, sectionAttrs } = source
		return renderReference<ViewNode>(
			handle.api,
			(kind, props, children) => ({ kind, props, children }),
			{ slots, rowAttrs, cellAttrs, sectionAttrs } as ReferenceOptions<ViewNode>,
		)
	})
</script>

<Tree {content} {presentation} />
