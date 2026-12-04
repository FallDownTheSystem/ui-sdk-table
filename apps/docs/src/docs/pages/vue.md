# Vue

Compose your app’s table from native Vue parts, with slots for its content and bindings for its state.

For exact imports and part signatures, see the [Vue API reference](./api-vue.md).

## Install

```sh
pnpm add @ui-sdk-table/vue
```

Use Vue 3.5 or newer. See [Installation](./installation.md) for peer dependencies and TypeScript setup.

## Start with parts

Use `TableRoot` to connect the table primitive. Add the head, body, rows and cells you need. Give the root an accessible name, each row a stable id and each cell its grid coordinates.

<Example name="table-components/parts" caption="Tab to the table, then use the arrow keys to move between planets and their moon counts." />

## Study the complete table

For a working example of the full composition, import `Table` from `@ui-sdk-table/vue/reference`. The reference generates the header, rows and cells, exposes scoped slots and supports `v-model`. Use it to learn or prototype. It is not a finished table design and is not the recommended starting point for an app.

- [Reference implementation](./reference-implementation.md) explains how this example differs from the parts.
- [First table](./first-table.md) shows the reference with data, sorting and styles.
- [State and events](./state-and-events.md) shows how to accept or refuse changes.
