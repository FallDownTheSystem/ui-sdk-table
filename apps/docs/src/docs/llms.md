# ui-sdk-table for Vue

> UI SDK Table composes table behaviors into a shared primitive. Vue parts connect those behaviors to your markup. A person uses the keyboard or pointer; an agent operates the same table through its actions.

This file is the context an agent needs to build a table with @ui-sdk-table/vue: what the library is and the conventions every page shares, then the pages of "Get started", then every page with one line. Read the pages of the features you use. It is generated from the docs of the repository, for this commit.

Start with `TableRoot` and the native Vue parts in [Vue](./vue.md). The full `Table` in `@ui-sdk-table/vue/reference` is a [reference implementation](./reference-implementation.md), not the final table for your app. The slot names below describe that reference.

## Conventions

- `Table` takes `rows`, `columns` and `aria-label`. Each row has a stable `id`. The table never copies or changes a row object.
- Each state has three props: `<key>`, `default<Key>` and the event `<key>-change` with `(value, details)`. `details.reason` says why it changed, and `details.cancel()` refuses it. `v-model:<key>` controls it.
- An edit reaches the owner of the rows through `@cell-edit`. The table never writes a row; `applyEdits` is a helper for the owner.
- Every cell is a slot: `#cell`, `#col-<column id>`, `#header`, `#header-<column id>`, `#foot` and more. A slot gets the row, the column, the value and the text.
- Looks come from `data-slot` on every part and from state as `aria-*` and `data-*` attributes and a few CSS variables. The table sets no class and no inline style for state.
- `createTableController()` gives every action and read to code outside the table: `getView()`, `getFacets()`, `getTotals()` and `subscribe()` for the controls beside a table.
- An action that gets a wrong argument throws a message that lists the valid values.
- The controls around a table, such as a search field, a select or a pagination, come from the design system of the app. UI SDK ships them as headless components too.

Use the [Vue API reference](./api-vue.md) for exports and native parts. Only the [Vue reference Table](./reference-table.md) has the complete Vue prop, event and slot list. All adapters share the [column types](./reference-columns.md), [controller methods](./reference-controller.md), [view and row types](./reference-view.md), [messages](./reference-messages.md), [formulas](./reference-formulas.md) and [export types](./reference-export.md).

The UI SDK docs for Vue are at `node_modules/@ui-sdk/vue/docs/llms.txt`.
