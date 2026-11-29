# Agents

Let an agent find a table on the page, read it and act on it, with the same actions that a person has.

## Connect an agent

Start with UI SDK’s [Connect an agent](https://ui-sdk.dev/docs/agents/connect-an-agent) guide to connect your agent to a running app. Tables built with `ui-sdk-table` use the same connection as other UI SDK components. Give the table an `aria-label` so the agent can find it by name.

The example below runs an agent inside this page. It demonstrates table actions; it does not connect an external agent. To let a coding agent in your terminal use a table in your browser, see [WebMCP](./webmcp.md). To have a coding agent build the table instead, see [Skills](./skills.md).

<Example name="agents/agent" caption="Press Heaviest first: the agent sorts by tons. Press Sort by weight: no column has that id, and the table refuses with a message that lists the columns." />

## What an agent sees

- `agent.snapshot()` lists the table with its name, its state and its actions.
- The snapshot holds the controlled state of the table, such as `sort`, `filter` and `selected`. It holds no cell format and no formula: an agent reads those with `getCellFormat` and `getFormulaSummary`, so a snapshot of 50,000 rows stays small.
- `agent.act({ steps: [{ ref: 'Ships in port', action: 'sortBy', args: ['tons', 'desc'] }] })` calls an action. Its answer has `ok`, and `error.message` when the table refused.

## The actions

The actions are the methods of the controller: sort, search and filter, groups and pages, rows, selection, columns, cells, the sheet, formulas, `exportData`, and the reads `getFacets`, `getTotals` and `getSelectionSummary`.

An action checks its arguments. A wrong one throws a message that lists the valid values, such as `No column "weight" to sort by. Columns: name, port, tons.` The agent reads it and tries again.

## A change from an agent

A change that an agent made reaches the events as any change does, with `details.source` set to `agent`. Listen to it for analytics; never give an agent other rules than a person.

## Keep going

- [Controller and view](./controller-and-view.md) lists every method.

See the [More tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=more).
