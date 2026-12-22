# Skills

Use the `ui-sdk-table` skill to help a coding agent build and test an interactive table in React, Vue, Svelte, Solid, Angular or Web Components.

The table skill helps the agent choose parts from your app’s adapter. The separate `ui-sdk` skill helps it build the controls around the table, such as a search field or a column menu. Neither skill installs a table in your app. For that, see [Installation](./installation.md). To let an agent **operate a running table** instead of writing its code, follow UI SDK’s [Connect an agent](https://ui-sdk.dev/docs/agents/connect-an-agent) and the [table actions example](https://ui-sdk-table.fdts.dev/docs/agents.md#connect-an-agent). For an agent in your terminal, such as Claude Code or Codex, see [WebMCP](./webmcp.md).

## Install the skill

From the app’s project directory, install the table skill for your coding agent:

```bash
npx skills@latest add FallDownTheSystem/ui-sdk-table --skill ui-sdk-table
```

The Skills CLI discovers `skills/ui-sdk-table/SKILL.md` in the table repository. To see the available skills without installing one, use `npx skills@latest add FallDownTheSystem/ui-sdk-table --list`. If you need the skill from a particular checkout rather than the default branch, use that checkout’s local path in place of `FallDownTheSystem/ui-sdk-table`.

If your app uses UI SDK controls around the table, also install the `ui-sdk` skill:

```bash
npx skills@latest add vercel-labs/ui --skill ui-sdk
```

If your agent doesn’t support skills, point it at [the table skill](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/skills/ui-sdk-table/SKILL.md) and the `references/` directory beside it. The table skill lives in the repository, not in the npm adapter. Each adapter ships its own guide at `node_modules/@ui-sdk-table/<adapter>/docs/llms.txt`; replace `<adapter>` with `react`, `vue`, `svelte`, `solid`, `angular` or `web`. UI SDK also ships its version-matched skill at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`.

## Use the skill

Ask for a component your project can reuse. Describe what belongs to the component and what each page supplies. For example:

```text
Use ui-sdk-table to build a reusable DataTable for this project. Check our shared components first. If we already have a table component, extend it instead of adding another.

Use the native table parts for our framework and follow our design system. Let each page supply its rows, column definitions and accessible table name. Give pages a way to customize a cell, such as a link in a name column. Keep sorting and pagination optional.

Show how to use the component with two different row types. Test that both uses work without changes to DataTable.
```

The skill directs the agent to the guide for the project’s framework. The [reference implementation](./reference-implementation.md#source-code) shows one way to compose the parts; your project owns its component’s public API and appearance. For an HTML page with no bundler or installed packages, ask for the standalone parts in the [Web Components guide](https://ui-sdk-table.fdts.dev/docs/web-components.md) instead.

## Report a bug

If the component fails, ask the agent to reproduce the problem with sample rows and no private app code. Have it check existing issues and show you the report before it opens one. Report table or adapter bugs in [ui-sdk-table issues](https://github.com/FallDownTheSystem/ui-sdk-table/issues). If the same failure occurs in a UI SDK component without the table, use [UI SDK issues](https://github.com/vercel-labs/ui/issues) instead.
