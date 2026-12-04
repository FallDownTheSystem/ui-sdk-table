# @ui-sdk-table/web

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/web)](https://www.npmjs.com/package/@ui-sdk-table/web) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/web) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

Headless custom elements backed by `@ui-sdk-table/core` and the `@ui-sdk/web` renderer. Supply the markup and row data; the table primitive provides the grid semantics, keyboard interactions and state changes.

- **Plain HTML:** `pnpm --filter @ui-sdk-table/web build` creates `packages/web/dist/table.js`. Load it as an ES module; it registers the elements with no other imports. See the [complete HTML example](https://ui-sdk-table.fdts.dev/docs/frameworks/web-components#run-it-without-a-framework).
- **Bundled app:** import `defineTableElements` from `@ui-sdk-table/web` and call it on the client. Register before creating parts or let it upgrade existing markup. Set `rows` and `columns` as JavaScript properties and listen for `sortchange`, `selectedchange` and other change events on the root.
- **Opt-in reference:** `defineReferenceTable()` from `@ui-sdk-table/web/reference` registers `<ui-reference-table>`. For plain HTML, use `dist/table-reference.js` alone. This separate implementation generates native rows, headers, totals, editors and other parts from the shared reference composition. See the [reference table example](https://ui-sdk-table.fdts.dev/docs/frameworks/web-components#use-the-opt-in-reference-table).
- **Verification:** `vp test --project web --run` exercises properties, registration, agents and cancellation. `pnpm --filter @ui-sdk-table/web test:e2e` builds the module and runs the guide’s HTML example in Chromium.
