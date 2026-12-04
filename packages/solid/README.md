# @ui-sdk-table/solid

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/solid)](https://www.npmjs.com/package/@ui-sdk-table/solid) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/solid) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

Headless Solid 2 parts for the `@ui-sdk-table/core` grid. Install with `pnpm add @ui-sdk-table/solid` in a Solid 2 app using `@solidjs/web`.

[Build a sortable, selectable first table](https://ui-sdk-table.fdts.dev/docs/frameworks/solid) · [Guide and TSX example as Markdown](https://ui-sdk-table.fdts.dev/docs/frameworks/solid.md)

`TableRoot` owns one primitive instance. The main entry keeps `Table` as an alias. Compose native `TableHead`, `TableBody`, rows and cells as JSX children. Use `For` over the `TableBody<Person>` child function’s `rows` and key by stable row id. Pass controlled state as signal reads; `@ui-sdk/solid/primitive` connects changes, part state and `render` to the core. The main entry does not generate rows or supply styles.

For a complete example, import `Table` from `@ui-sdk-table/solid/reference`. It generates a keyed native table with the same core options. Customize content with `slots`, or use the separate parts for your own layout.
