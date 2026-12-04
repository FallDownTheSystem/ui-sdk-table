<script lang="ts" generics="Row">
	import { getContext, onDestroy, type Snippet } from 'svelte'
	import type { PrimitiveHandle } from '@ui-sdk/svelte/primitive'
	import { structureSnapshot, table } from '@ui-sdk-table/core'
	import { renderReference, type ReferenceOptions } from '@ui-sdk-table/core/reference'
	import Tree from './Tree.svelte'
	import type { ReferenceProps, ViewNode } from './types.js'

	let { source }: { source: ReferenceProps<Row> } = $props()
	const handle = getContext<PrimitiveHandle<typeof table>>(table)
	const snapshot = structureSnapshot(handle.instance)
	let version = $state.raw(snapshot())
	onDestroy(handle.instance.subscribe(() => {
		version = snapshot()
	}))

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

<Tree {content} />
