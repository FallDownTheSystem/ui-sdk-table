# Reference implementation

Use the complete table to study how the parts work together, not as the default component for your app.

## Start with parts

The framework package gives you the root, head, row, cell and editor parts. Compose the parts you need and keep markup, cell content, controls and styling in your app. The framework guides show a first table built this way: [React](https://ui-sdk-table.fdts.dev/docs/react.md), [Vue](https://ui-sdk-table.fdts.dev/docs/vue.md), [Svelte](https://ui-sdk-table.fdts.dev/docs/svelte.md), [Solid](https://ui-sdk-table.fdts.dev/docs/solid.md), [Angular](./angular.md) and [Web Components](https://ui-sdk-table.fdts.dev/docs/web-components.md).

To render every kind of row and cell the way the reference does, read the plan of the table with [Table layout](./table-layout.md), build what each cell gets with [Slot props](./slot-props.md), and drop the table's own names from outside attributes with [Owned attributes](./owned-attributes.md).

## Inspect a complete table

Each adapter also has an explicit `/reference` entry. The reference renders the table structure for you, including grouped headers, body rows and footers. It shows how features such as sorting, editing and the row window fit together. It is a working example you can run, read and adapt. It is not a finished product, a design system, or the recommended default.

| Framework | Opt-in entry | Export |
| --- | --- | --- |
| React | `@ui-sdk-table/react/reference` | `Table` |
| Vue | `@ui-sdk-table/vue/reference` | `Table` |
| Svelte | `@ui-sdk-table/svelte/reference` | `Table` |
| Solid | `@ui-sdk-table/solid/reference` | `Table` |
| Angular | `@ui-sdk-table/angular/reference` | `Table`, for `<table uiReferenceTable>`, and `TableSlot` for its templates |
| Web Components | `@ui-sdk-table/web/reference` | `defineReferenceTable()` registers `<ui-reference-table>` |

Vue also retains its original `Table` export for existing applications. Its [first table example](./first-table.md) demonstrates the reference in action. Import from the explicit entry in new examples so readers can see which approach you chose.

## Source code

**Framework source** shows the implementation behind the selected adapter’s `/reference` entry. Use the framework selector in the header to compare adapters without leaving this page. Select a file to read or copy its complete contents.

**Shared composition** shows how `@ui-sdk-table/core` builds the header, body, editor and footer from the same parts. Start there to see which decisions all six adapters share.

To read the source offline, open the source maps in the `dist` folder of the installed adapter: each `.js.map` holds the TypeScript source, with its comments, in `sourcesContent`. Start at `dist/reference.js.map`, or at the map of the file that `dist/reference.js` imports when it only passes a chunk on. The Svelte adapter ships its reference as `.svelte` files in `dist/reference`. For the shared composition, read `node_modules/@ui-sdk-table/core/dist/reference.js.map` the same way.
