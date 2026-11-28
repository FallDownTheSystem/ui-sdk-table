# Test the app’s table

Render your app’s composition with the test renderer for its own framework. For bundled Web Components call `defineTableElements()` before mounting DOM parts; for standalone HTML serve the actual page and its `table.js` over HTTP. Never import Vue to test another adapter. For installed packages, follow the matching UI SDK `docs/llms.txt` for agent setup.

## Prove the wiring

Render two rows in a named grid (for example, “Ships in port”) with different values for a sortable column (such as `tons`). Use the `createAgent` from the matching `@ui-sdk/<adapter>/agent` entry with the packaged adapter, and wait for the mounted table to appear in `agent.snapshot()` by accessible name. Then run the same action that a user can perform:

```ts
const result = await agent.act({
	steps: [{ ref: 'Ships in port', action: 'sortBy', args: ['tons', 'desc'] }],
})
```

Assert `result.ok`, **then assert the rendered row order** after the framework’s update. A listener can refuse a proposed change. Try an unknown column id and assert that the error names a valid id. Select or edit the first visible row after sorting: verify the app received its id, not the original first row’s id. Unmount the table before the next test.

## What needs a browser

- **Tab and arrows.** Tab enters the grid once. Arrows move to the expected cell; Tab leaves. When editing is enabled, test the editor’s Tab commit and Escape cancel, including where focus lands.
- **Controls.** Activate each sort header, filter and page or column control you supply. Assert the visible rows, not only a callback count. Close a popup and check focus returns to its trigger or active cell as intended.
- **Layout.** An open editor should not widen its column. Pinned cells and sticky headers must paint opaque backgrounds and stay inside their frame.
- **Contrast.** Check text (4.5:1), focused edges and state indicators (3:1) against the actual background, including selected, ranged and pinned states. jsdom cannot measure these.
- **Standalone Web Components.** Load the HTML with no bundler or package resolution. Assert the custom element upgrades, a header press sorts visible rows, and selection emits a DOM event on the root. The upstream `web.js` alone is not a table test.

Type-check the target app with its compiler and report the browser and agent checks you ran. A passing framework mount does not establish tab order, color or sticky layout.
