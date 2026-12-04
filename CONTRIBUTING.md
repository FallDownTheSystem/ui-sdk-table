# Contributing

Thank you for helping with ui-sdk-table. This file explains how to report a problem, build the repository and send a change.

## Report a problem

Open [an issue](https://github.com/FallDownTheSystem/ui-sdk-table/issues/new/choose) and choose the bug report or the feature request. A bug report with the adapter, the versions and the smallest code that shows the problem is the fastest to fix. If the same failure happens in a UI SDK component without the table, report it to [UI SDK](https://github.com/vercel-labs/ui/issues).

## Set up

You need Node.js 22.18 or newer, which runs a TypeScript file itself (`pnpm docs:write` does that), and pnpm (the version is in `packageManager` of `package.json`). The scripts run Vite+ (`vp`) from the dev dependencies.

```bash
pnpm install
pnpm dev          # the docs app on http://localhost:5180
```

The browser tests need Chromium once: `pnpm --filter docs exec playwright install chromium`.

## Where things go

| Folder | What it holds | It imports |
| --- | --- | --- |
| `packages/core` | The table primitive, its behaviors and pure row helpers. No framework. | `@ui-sdk/core` only |
| `packages/vue`, `packages/react`, `packages/svelte`, `packages/solid`, `packages/web` | The parts of each framework. | the core and the matching UI SDK renderer |
| `apps/docs` | The docs site, the sink page, test pages and the browser tests. | everything |

Never import against these arrows. The library holds logic and no looks: state, keys, attributes, CSS variables and data for the controls around a table. A change that only gives looks belongs to the app that uses the table.

## Make a change

- Follow the state contract of every state key: `<key>`, `default<Key>` and `on<Key>Change(value, details)`.
- Show state as `aria-*` and `data-*` attributes and CSS variables, never as a class or an inline style.
- An action that gets a wrong argument throws a message that lists the valid values.
- Never copy or change a row object of the caller. Rows have a stable id.
- A new behavior gets its own tests: `mount` of `@ui-sdk/core/testing` for the primitive, `@vue/test-utils` for Vue parts, and Playwright for keys, focus, the pointer and layout. A keyboard or focus rule is not done until a browser test covers it.
- A new option, method or slot prop gets a comment in the source, a line on its docs page, and a tile on the sink page (`apps/docs/src/sink`) or a reason in `NOT_SHOWN` of `sink.test.ts`.
- A docs page is `apps/docs/src/docs/pages/<id>.md`, listed in `apps/docs/src/docs/nav.ts`. After a change of a page or an example, run `pnpm docs:write`: it writes the Markdown that ships in the packages, and a test fails while that is stale.
- A change of the row pipeline, the sheet or the formulas needs its benchmark run again, with the numbers in `docs/benchmarks.md`.

Code style: tabs, single quotes and no semicolons (`pnpm check --fix` formats). `noUncheckedIndexedAccess` is on: guard or give a default, and do not use `!`, `as any` or `@ts-ignore`. A comment explains why the code is as it is. Example and test data takes names of persons from many countries.

## Check a change

Run these before you open a pull request. CI runs the same checks on every pull request.

```bash
pnpm check        # format, lint and type-aware lint
pnpm type-check   # vue-tsc --build and the Svelte checks
pnpm test         # unit tests
pnpm test:e2e     # browser tests, when a page, a part or a key changed
pnpm build        # build the packages
pnpm packs        # build, pack and check every package as npm gets it
```

## Commits and releases

A commit subject starts with a [Conventional Commits](https://www.conventionalcommits.org) type. `feat`, `fix`, `perf`, `refactor`, `docs`, `deps` and `chore` go into the changelog; `test`, `ci` and `build` do not. A commit that changes only `apps`, `docs` or `.github` releases nothing.

Mark a breaking change with `!` after the type (`feat!: ...`) or a `BREAKING CHANGE:` footer in the body. A move to a newer UI SDK beta is a breaking change (`deps!: ...`) when an API of UI SDK that the table uses changed in that beta, and a plain `deps:` commit otherwise. Before 1.0 a breaking change raises the minor version and every other release is a patch; [Versions and stability](https://ui-sdk-table.fdts.dev/?page=versioning) explains the policy.

release-please makes every release from the commits on `master`. Do not change a `version`, `.release-please-manifest.json` or `CHANGELOG.md` by hand, and do not make a tag.

## Licence

By contributing, you agree that your contribution is released under the [MIT License](./LICENSE) of this repository.
