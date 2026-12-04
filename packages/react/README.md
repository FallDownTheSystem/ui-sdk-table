# @ui-sdk-table/react

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/react)](https://www.npmjs.com/package/@ui-sdk-table/react) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/react) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

Headless React 19 parts for the `@ui-sdk-table/core` grid. Install with `pnpm add @ui-sdk-table/react` in a React app.

[Build a sortable, selectable first table](https://ui-sdk-table.fdts.dev/docs/frameworks/react) · [Guide and TSX example as Markdown](https://ui-sdk-table.fdts.dev/docs/frameworks/react.md)

`TableRoot` owns one primitive instance. The main entry keeps `Table` as an alias. Compose native `TableHead`, `TableBody`, rows and cells as JSX children. Use a `TableBody<Person>` child function to render the current row model, including sort and filter results. Core options, controlled callbacks, part state, `render` and refs go through `@ui-sdk/react/primitive`; the main entry does not generate rows or supply styles.

For a complete example, import `Table` from `@ui-sdk-table/react/reference`. It generates the native table with the same core options. Customize content with `slots`, or use the separate parts for your own layout.
