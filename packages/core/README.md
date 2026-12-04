# @ui-sdk-table/core

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/core)](https://www.npmjs.com/package/@ui-sdk-table/core) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/core) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

The framework-free part of the headless table: the table primitive, its behaviors and the pure row helpers, built on `@ui-sdk/core`. An app uses it through [`@ui-sdk-table/vue`](https://www.npmjs.com/package/@ui-sdk-table/vue), which depends on it.

- `@ui-sdk-table/core/reference` composes the complete table layout from the primitive API. `buildReference(api)` returns the children of the root. Each part has a `kind`, `props`, and optional `children(state)` function. Call `children` from the part's render callback, not while building its parent, so a cell subscribes to its own state. `renderReference(api, factory, options)` builds native nodes directly and accepts typed slot functions.
- `@ui-sdk-table/core/export` holds the CSV and Excel writers.
- `@ui-sdk-table/core/formulas` holds the formula engine.
- The package ships JavaScript with type declarations, so the compiler options of an app do not reach into it.

The docs are at <https://ui-sdk-table.fdts.dev/>.
