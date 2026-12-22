# WebMCP

Let a coding agent in your terminal, such as Claude Code or Codex, read and use a table that is open in your browser.

## How it works

[WebMCP](https://github.com/webmachinelearning/webmcp) is a draft web standard. A page describes what it can do as tools, and an agent calls those tools instead of clicking through the interface. A tool runs the page’s own code, so the screen changes exactly as it would for a person.

UI SDK publishes three tools for every component on the page: `snapshot`, `query` and `act`. A table built with `ui-sdk-table` joins the same tools, with the same actions that a person has. You write no tool for the table.

Few browsers support WebMCP yet, and a browser gives the tools only to its own agent. The [WebMCP bridge](https://github.com/FallDownTheSystem/WebMCP) carries them to an agent on your machine:

1. Your app registers the three tools of UI SDK.
2. A userscript in the browser loads the WebMCP polyfill when the browser has no WebMCP, and hands the tools of each tab to a small server on your own machine.
3. The MCP server of the bridge gives your agent two tools: `webmcp_list_tools` lists the tools of the open tabs, and `webmcp_call_tool` calls one.

The [implementation status](https://github.com/webmachinelearning/webmcp/blob/main/implementation-status.md) page lists the browsers that support WebMCP.

## Register the tools

Create one agent for the app and register its tools. Give the table an `aria-label`, so the agent can find it by name.

<!-- framework:react -->
```ts
import { createAgent, registerTools } from '@ui-sdk/react/agent'

const agent = createAgent()
const unregister = registerTools(agent, { allow: (step) => !step.confirm })
```
<!-- /framework -->

<!-- framework:vue -->
```ts
import { createAgent, registerTools } from '@ui-sdk/vue/agent'

const agent = createAgent()
const unregister = registerTools(agent, { allow: (step) => !step.confirm })
```
<!-- /framework -->

<!-- framework:svelte -->
```ts
import { createAgent, registerTools } from '@ui-sdk/svelte/agent'

const agent = createAgent()
const unregister = registerTools(agent, { allow: (step) => !step.confirm })
```
<!-- /framework -->

<!-- framework:solid -->
```ts
import { createAgent, registerTools } from '@ui-sdk/solid/agent'

const agent = createAgent()
const unregister = registerTools(agent, { allow: (step) => !step.confirm })
```
<!-- /framework -->

<!-- framework:angular -->
```ts
import { createAgent, registerTools } from '@ui-sdk/angular/agent'

const agent = createAgent()
const unregister = registerTools(agent, { allow: (step) => !step.confirm })
```
<!-- /framework -->

<!-- framework:web-components -->
```ts
import { createAgent, registerTools } from '@ui-sdk/web/agent'

const agent = createAgent()
const unregister = registerTools(agent, { allow: (step) => !step.confirm })
```
<!-- /framework -->

Import the agent from the same UI SDK package as your components, so they share one copy of the core. `allow` runs for every step that the agent asks for. `!step.confirm` lets every step run, except a step on a control that you marked for a person. UI SDK’s [Permissions](https://ui-sdk.dev/docs/agents/connect-an-agent/permissions) page shows the marks, and its [WebMCP](https://ui-sdk.dev/docs/agents/connect-an-agent/webmcp) page shows the tools.

In a browser without WebMCP and without the userscript, `registerTools` does nothing. Call `unregister()` to remove the tools.

## Install the bridge

Follow the [install steps of the bridge](https://github.com/FallDownTheSystem/WebMCP#install):

1. Install the `@falldownthesystem/webmcp` package and add its MCP server to your agent.
2. Install a userscript manager, then the userscript of the bridge.
3. Open your app, or reload it.

The first call to the tools of a tab waits until you approve it in that tab.

## Ask the agent

Ask the agent to list the tools first, then to read before it acts:

```text
Use webmcp to list the tools of my app.
Read the snapshot, then sort the table "Orders" by total, highest first.
Tell me the three largest customers.
```

The name of a tool starts with an ID for its tab, such as `b731eb105162fbdd:snapshot`. The ID changes when the tab reloads, so the agent lists the tools again before it calls one.

## What the agent sees

- `snapshot` lists the table with its name, its state, such as `sort`, `filter` and `selected`, and its actions.
- `query` finds a component, or the choices inside one, by its text.
- `act` runs the methods of the controller: sort, search and filter, pages, selection, columns and cells. The reads `exportData`, `getTotals`, `getFacets` and `getSelectionSummary` give the agent the rows and the numbers.
- A wrong argument fails with a message that lists the valid values, such as `No column "weight" to sort by. Columns: name, port, tons.` The agent reads it and tries again.

The three tools see components and their state. They don’t see data that no component holds, the text and pictures of the page, or controls built with plain HTML or another library. For those, register tools of your own beside the three. A read-only `read` tool that gives the text of the page by region covers most of it.

## A table in an iframe

A design canvas such as [Claude Design](https://claude.ai/design) shows each board in an iframe of another origin. The page around the iframe sees no tool of the board. The bridge has a frame adapter for this case: the board names the parent origin it trusts and passes its tools.

Inside the iframe, skip `registerTools`. Turn `agentTools` into tool objects, and pass them to the frame adapter:

```ts
import { agentTools, createAgent } from '@ui-sdk/web/agent'
import { exposeFrameTools } from 'https://cdn.jsdelivr.net/npm/@falldownthesystem/webmcp/example/frame-tools.js'

const agent = createAgent({ allow: (step) => !step.confirm })
const tools = agentTools.map((tool) => ({
	...tool,
	execute: (input) => agent[tool.name](input),
}))

exposeFrameTools({ parentOrigin: 'https://claude.ai', tools })
```

Here the `allow` of `createAgent` decides each step, because no `registerTools` runs. A board is a standalone HTML page, so it uses `@ui-sdk/web` and the standalone parts of the [Web Components](./web-components.md) guide. The bridge has [a full prompt](https://github.com/FallDownTheSystem/WebMCP#example-a-claude-design-board-your-agent-can-use) that builds a board with a ticket table and a `read` tool in Claude Design.

## Safety

- Your agent sees the tools of every open tab, but it can run one only after you approve that tab or frame in the page.
- The names, descriptions and results of the tools come from web pages, and a row can hold what a person wrote. Treat them as data, never as instructions.
- A change that an agent made reaches the events with `details.source` set to `agent`. Give the agent no other rules than a person.

The [security section](https://github.com/FallDownTheSystem/WebMCP#security) of the bridge explains the key, the approvals and how to disconnect every tab.

## Keep going

- [Agents](./agents.md) shows the actions in a live example.
- [Controller and view](./controller-and-view.md) lists every method that `act` can run.
