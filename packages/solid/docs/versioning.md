# Versions and stability

Know what a new version of the table can change before you upgrade.

UI SDK Table builds on UI SDK, which is still in beta. Until UI SDK reaches 1.0, the API of the table can still change in a way that breaks your code. Such a release raises the minor version, so the version range in your `package.json` keeps it out until you choose to upgrade.

## One version for every package

The core and the five adapters are released together, at one version. An adapter depends on the core of its own version, so the adapter is the only table package your app installs.

## Before 1.0

| Release | What it holds | Example |
| --- | --- | --- |
| Minor | At least one breaking change | 0.2.12 → 0.3.0 |
| Patch | New features, fixes and dependency updates, and no breaking change | 0.2.12 → 0.2.13 |

npm, pnpm and Yarn read a caret range of a 0.x version as patches only: `^0.2.12` takes 0.2.13 and never 0.3.0. Keep the caret range that the install writes. To take a new minor version, read its changelog, change the range and update your code.

A change is breaking when code or styles written for the previous version can fail or behave differently after the upgrade: something the docs name is removed or renamed, or does something else.

## UI SDK

Each adapter names the exact UI SDK beta it needs in its `peerDependencies`. A release can move to a newer beta. Its changelog lists the move under Dependencies, and your app then needs that same version of UI SDK. See [Peer dependencies](./installation.md#peer-dependencies).

The move is a breaking change, and so a minor version, when an API of UI SDK that the table uses changed in the new beta. Otherwise it comes in a patch.

## After 1.0

When UI SDK reaches 1.0, the API of the table freezes and the packages follow [semantic versioning](https://semver.org): a breaking change needs a major version, a new feature a minor version and a fix a patch.

## Changelog

Each release has its notes on [GitHub releases](https://github.com/FallDownTheSystem/ui-sdk-table/releases) and in [`CHANGELOG.md`](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md). The notes of a minor version before 1.0 start with its breaking changes, under the heading "⚠ BREAKING CHANGES".

## Report a problem

Open [a bug report or a feature request](https://github.com/FallDownTheSystem/ui-sdk-table/issues/new/choose) on GitHub. [`CONTRIBUTING.md`](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CONTRIBUTING.md) explains how to build and test a change.
