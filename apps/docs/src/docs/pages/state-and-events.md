# State and events

Start a state where you want it, hold it in your app, and hear each change with its reason.

Every state of the table works the same way, as the state of a UI SDK component does. Use `default<Key>` to choose an initial value, or pass the current value and handle change requests to keep the state in your app.

<Example name="state-and-events/controlled" caption="Press a header to sort. The line under the table says the sort and its reason. Press Club alone and the app refuses it; press Goals, then Club with Shift, and the sort holds both." />

## Three props for each state

| Prop | What it does |
| --- | --- |
| `<key>` | The current value when the app holds the state |
| `default<Key>` | Where the state starts when the table holds it |
| `on<Key>Change` | The core callback for a requested change, with `(value, details)` |

<!-- framework:vue -->
Use `v-model:sort` to accept sort changes and `@sort-change` to inspect or cancel them. A cancelled change emits no `update:sort`.
<!-- /framework -->

<!-- framework:web-components -->
Listen for `sortchange` on the element. Read `event.detail.value` and `event.detail.reason`; assign the accepted value to `table.sort` or refuse it with `event.preventDefault()`.
<!-- /framework -->

The keys are `sort`, `filter`, `groupBy`, `page`, `expanded`, `selected`, `columnVisibility`, `columnOrder`, `columnWidths`, `columnPinning`, `rowPinning`, `columnAggregates`, `cellFormats`, `cellFormulas` and `cellRange`.

`columnWidths` and `cellRange` change at each step of a drag. The core callbacks `onColumnWidthsCommit` and `onCellRangeCommit` run once, when the drag ends.

## The details of a change

- `details.reason` says why the state changed: `press`, `item-press`, `list-navigation`, `input-change`, `imperative` (a call of the controller), `reset`, `drag`, `move-key`, `resize-key`, `escape-key`, `shortcut`, `undo` or `redo`. The type is `TableReason`.
- `details.event` is the event behind the change, when there was one.
- `details.source` says how the person caused it: `mouse`, `touch`, `pen`, `keyboard`, `virtual`, `agent` for a call of an agent, or `programmatic`. Read it for analytics, never for behavior.
- `details.cancel()` refuses the change. If your app controls the value, leave it unchanged when refusing the request.

## The table never changes your data

The rows and the columns are yours. The table never copies or changes a row object. Each row needs a stable id: the `id` property, or what `getRowId(row, index, parent)` returns.

An edit of a cell is no state. The table reports the edits (`onCellEdit` in the core API), and the app puts the value into its rows: see [Editing](./cell-editing.md).

If your app only needs to hear a change, let the table hold the value: use `default<Key>` and listen for changes without passing `<key>` back.

## Keep going

- [Controller and view](./controller-and-view.md) changes a state from code, and reads what the table shows.
