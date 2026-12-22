# Changelog

## [0.5.3](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.5.2...v0.5.3) (2026-12-22)


### Miscellaneous

* the Angular package joins at the version of the others ([9e0193b](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9e0193bd852ed61ff1c6fbd961f051bbc20ca6fb))

## [0.5.2](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.5.1...v0.5.2) (2026-12-22)


### Features

* Home, End, Page Up and Page Down on the handle of a column ([4942692](https://github.com/FallDownTheSystem/ui-sdk-table/commit/494269236d6d1f86984530589a5e75c9e83c3d34))


### Documentation

* pin the browser modules, import the UI SDK layer and give every part its classes ([07392e2](https://github.com/FallDownTheSystem/ui-sdk-table/commit/07392e229fb287b2624727358ce31b5665bb7a5b))

## [0.5.1](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.5.0...v0.5.1) (2026-12-21)


### Dependencies

* **deps:** bump the npm-minor-and-patch group with 9 updates ([#34](https://github.com/FallDownTheSystem/ui-sdk-table/issues/34)) ([972bb21](https://github.com/FallDownTheSystem/ui-sdk-table/commit/972bb213d9cc458476f0c4a047e66e86e7e96dde))
* take UI SDK 0.1.0-beta.26 ([#35](https://github.com/FallDownTheSystem/ui-sdk-table/issues/35)) ([15392b2](https://github.com/FallDownTheSystem/ui-sdk-table/commit/15392b2ffc172e11e9cfe70b932d4917586e60d9))

## [0.5.0](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.4.0...v0.5.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* UI SDK APIs that the table uses changed in beta.25.

### Dependencies

* bump motion from 14.14.0 to 15.0.2 ([#31](https://github.com/FallDownTheSystem/ui-sdk-table/issues/31)) ([e9b4d9c](https://github.com/FallDownTheSystem/ui-sdk-table/commit/e9b4d9cc7565b6ba0598903795e6576a8ec60861))
* **deps:** bump the npm-minor-and-patch group with 9 updates ([#30](https://github.com/FallDownTheSystem/ui-sdk-table/issues/30)) ([5e7d47c](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5e7d47c64cee7413bfdd649d1f6f5df608e3c304))
* take UI SDK 0.1.0-beta.25 ([#32](https://github.com/FallDownTheSystem/ui-sdk-table/issues/32)) ([4f7bddc](https://github.com/FallDownTheSystem/ui-sdk-table/commit/4f7bddc2eb88e59d390824ea3543b7f344d45a07))

## [0.4.0](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.3.3...v0.4.0) (2026-12-07)


### ⚠ BREAKING CHANGES

* the subscribe of createController of UI SDK now calls its listener when the table attaches and when it detaches.

### Dependencies

* take UI SDK 0.1.0-beta.24 ([#26](https://github.com/FallDownTheSystem/ui-sdk-table/issues/26)) ([1d2364d](https://github.com/FallDownTheSystem/ui-sdk-table/commit/1d2364d17949dc30e019588ae1b2d7cd21dd5a95))

## [0.3.3](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.3.2...v0.3.3) (2026-12-07)


### Dependencies

* **deps:** bump the npm-minor-and-patch group with 3 updates ([#25](https://github.com/FallDownTheSystem/ui-sdk-table/issues/25)) ([ed713ae](https://github.com/FallDownTheSystem/ui-sdk-table/commit/ed713ae56d31a36ef1e8f1eb0063b052809298d4))
* take vite-plus 1.9.0 with the vite alias on vite-plus-core 8.4.0 ([#27](https://github.com/FallDownTheSystem/ui-sdk-table/issues/27)) ([fd4fe2e](https://github.com/FallDownTheSystem/ui-sdk-table/commit/fd4fe2e8cf6f4c377231498858f2c176f3defadd))

## [0.3.2](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.3.1...v0.3.2) (2026-12-05)


### Bug Fixes

* a place of the screen, and holds for each listener of a report ([3bcd5f3](https://github.com/FallDownTheSystem/ui-sdk-table/commit/3bcd5f3a31687c57e23edeb7bfe7327784f5fcfb))

## [0.3.1](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.3.0...v0.3.1) (2026-12-05)


### Bug Fixes

* holds that follow the owner's listener, pass and cancel ([0edc301](https://github.com/FallDownTheSystem/ui-sdk-table/commit/0edc301f6dee4899df48ef3d9a03227b6db78062))
* the state of now reaches only the code that computes a change ([602610b](https://github.com/FallDownTheSystem/ui-sdk-table/commit/602610b71229e98c49a3734996d173113fee5a02))

## [0.3.0](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.13...v0.3.0) (2026-12-04)


### ⚠ BREAKING CHANGES

* the packages are renamed. `ui-sdk-table-core` is now `@ui-sdk-table/core`, `ui-sdk-table-vue` is `@ui-sdk-table/vue`, `ui-sdk-table-react` is `@ui-sdk-table/react`, `ui-sdk-table-svelte` is `@ui-sdk-table/svelte`, `ui-sdk-table-solid` is `@ui-sdk-table/solid` and `ui-sdk-table-web` is `@ui-sdk-table/web`; the entries keep their subpaths (`@ui-sdk-table/core/formulas`, `@ui-sdk-table/vue/reference`, ...). The packages now ship compiled JavaScript and type declarations from `dist`, not the TypeScript source from `src`. `referencePresentationKeys` is gone from `@ui-sdk-table/core/reference`.

### Features

* column window renders only the columns near the scroll frame ([a86ac0a](https://github.com/FallDownTheSystem/ui-sdk-table/commit/a86ac0a359b1474a36016c515359cbe3d41311e0))
* load more rows while the person scrolls ([7324d80](https://github.com/FallDownTheSystem/ui-sdk-table/commit/7324d809dca2e2356eeb0228047c87cd8b88ef07))
* publish the packages under the scope `[@ui-sdk-table](https://github.com/ui-sdk-table)` ([4a30570](https://github.com/FallDownTheSystem/ui-sdk-table/commit/4a30570995b825ff65f5a71787df6aad126746b0))
* ship built JavaScript and type declarations ([808fbb8](https://github.com/FallDownTheSystem/ui-sdk-table/commit/808fbb89c8e42acbba232c506227f39f116e4ae9))
* ship source maps with the source, to read the reference offline ([9e26c81](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9e26c811b0a888e89a9a06c931c800eb43790ca8))


### Bug Fixes

* a count of NaN and an options object passed again count as what they hold ([8937aa0](https://github.com/FallDownTheSystem/ui-sdk-table/commit/8937aa01c627c9f95a45d7d270711738d97c7506))
* a getChildren that comes or changes after the mount builds the rows again ([e543ff6](https://github.com/FallDownTheSystem/ui-sdk-table/commit/e543ff6ba0bb3d02016d42f7f9e962a9bf5620fa))
* a header group that the column window cuts covers no columns of other groups ([3db96d6](https://github.com/FallDownTheSystem/ui-sdk-table/commit/3db96d60c0585b7ed539a481b68f14774a1d5367))
* a new option reaches the parts on screen in every adapter ([f3e3381](https://github.com/FallDownTheSystem/ui-sdk-table/commit/f3e3381b8b1f468ce60163f79e1852010f3f8ea4))
* ask again after a sort, a filter or a grouping that the table does itself ([9d4159f](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9d4159f620675a0fea85c8ef508b4d99c5a74251))
* ask for more rows when the frame grows without a scroll ([2c59cdf](https://github.com/FallDownTheSystem/ui-sdk-table/commit/2c59cdf2e731a0f5fb95fe2f46b4c98cede6ce22))
* ask for no rows at the end of the old list after a new sort ([9e453d7](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9e453d7f80ecd5cb0ce55d545fe7c0f2edcb495d))
* ask for no rows when the end of the table is far above the screen ([6a215fd](https://github.com/FallDownTheSystem/ui-sdk-table/commit/6a215fdc73bc96a6e45c4a991c45fbfb21febe74))
* declare the standalone Web modules, so a strict app can import them ([aafeed7](https://github.com/FallDownTheSystem/ui-sdk-table/commit/aafeed725445b4f7f63985dcde8f4bb444c58e6d))
* give the pack folder to pnpm as an argument, not through a shell ([3aad018](https://github.com/FallDownTheSystem/ui-sdk-table/commit/3aad018b1a0ccd987bb37a84a3693ef6f4e80013))
* keep the aria-colspan of a caller where the table writes none ([1cc00f6](https://github.com/FallDownTheSystem/ui-sdk-table/commit/1cc00f6054e1a64e35293f11581259d2bc0090c8))
* keep the tab stop of a column window that scrolls before the first focus ([19c9cb1](https://github.com/FallDownTheSystem/ui-sdk-table/commit/19c9cb1cf15ff14c840b3f0532abf89a64e7ba98))
* let code and agents ask for more rows with loadMore ([8271310](https://github.com/FallDownTheSystem/ui-sdk-table/commit/827131093680ca4fed3565008475a9c725f4a18d))
* no spacer of the column window has the key of a column ([0f312de](https://github.com/FallDownTheSystem/ui-sdk-table/commit/0f312ded78c6b81e2fcf43a81e0b5d06c5ede2fc))
* refuse hasMore with a page of the table ([2a67510](https://github.com/FallDownTheSystem/ui-sdk-table/commit/2a675101822081465cb6c2166908da3999d293db))
* take a controlled value that may be undefined under exactOptionalPropertyTypes ([2aca7c8](https://github.com/FallDownTheSystem/ui-sdk-table/commit/2aca7c82683a5f0b8744431f355bbb7a07b8d4a0))


### Performance

* a new getRowId or canGroup is no change of the options ([96cc6b4](https://github.com/FallDownTheSystem/ui-sdk-table/commit/96cc6b488805421fcd958806f057159889d5c18f))
* an option that no part reads tells no part ([038862c](https://github.com/FallDownTheSystem/ui-sdk-table/commit/038862c568f01d7ff3a3aa1283256ce4d5842ffd))
* fully minify the standalone Web modules and split the Web build ([87f772d](https://github.com/FallDownTheSystem/ui-sdk-table/commit/87f772dd6a5ac28771d773fc1f76113bc9b54f10))
* keep the columns and the rows of one state for every part of a render ([618f012](https://github.com/FallDownTheSystem/ui-sdk-table/commit/618f012bab3ddbee92c5d37cd8c5f81d42d08dd8))
* render the Svelte reference table without running every part again ([9121dc9](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9121dc933f714418af0959c02c6e53d91cec5b68))


### Refactor

* compare new options with one set of options seen last ([9ef1b66](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9ef1b660acd132fa411b2fd961193920598f07e0))
* list the options that count as new rows ([5145a85](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5145a855fbf028557524ea32837b8ed3628bbf85))
* name the api of the table so a declaration file writes it once ([2859b11](https://github.com/FallDownTheSystem/ui-sdk-table/commit/2859b11ea9b920e9d92344332d96f8dc60252065))
* one scroll window for rows and columns ([2508415](https://github.com/FallDownTheSystem/ui-sdk-table/commit/25084153cec7e2638377a7943793aa9c3022965d))
* plan the reference tables again from one key of the structure ([c551a8a](https://github.com/FallDownTheSystem/ui-sdk-table/commit/c551a8a3ab71d9331382a572b4b8e7f667fbb0d5))


### Documentation

* a versions and stability page, a contributing guide and issue forms ([005062f](https://github.com/FallDownTheSystem/ui-sdk-table/commit/005062f0cb02d1576e47bb61a914d520a45edf25))
* answer a path of the package docs at x/ and x/index.html too ([85c2e91](https://github.com/FallDownTheSystem/ui-sdk-table/commit/85c2e9159c82572a29f315591db566ff984fdc0a))
* badges and links at the top of every README ([69ab794](https://github.com/FallDownTheSystem/ui-sdk-table/commit/69ab794846146861b984c2b355e974a4b6980837))
* give each page of the docs site a path, in sections with their own sidebar ([38ce07e](https://github.com/FallDownTheSystem/ui-sdk-table/commit/38ce07e39cce1c747dcbd05f892220b8506be9d6))
* give the size of every published entry, with a budget that CI checks ([1fffaf4](https://github.com/FallDownTheSystem/ui-sdk-table/commit/1fffaf44e41de898d045f58e2c607020bf95d128))
* link the docs, the sink and the test pages by their paths ([cff4a7f](https://github.com/FallDownTheSystem/ui-sdk-table/commit/cff4a7f7ea8d06502787fe31e62e80cba3d04d92))
* link the package READMEs to the docs site, and read the reference source from the source maps ([afac5cd](https://github.com/FallDownTheSystem/ui-sdk-table/commit/afac5cd3fc535997a0a4721bee07c3e22629d56b))
* one answer for every path of the docs site, in dev, preview and on both hosts ([881e9d6](https://github.com/FallDownTheSystem/ui-sdk-table/commit/881e9d6685e0300bdcd65830ec6e019aba2f558b))
* one home for the release policy ([110fd18](https://github.com/FallDownTheSystem/ui-sdk-table/commit/110fd18071577140b73db4096a0b71fb25528f5c))
* say in the project guide how an option reaches the parts on screen ([5607a66](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5607a6672af8cde737b2267a099c9dae6f16e3d8))
* say when a move to a newer UI SDK beta raises the minor version ([ccfb129](https://github.com/FallDownTheSystem/ui-sdk-table/commit/ccfb1299245a8a44641771bfa23c016ae41d6139))
* ship the versions page with every adapter ([9b380c3](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9b380c34a3c178d834d9da198c13aceddcd03f4c))
* sizes after the column window and the load-more mode ([c8fff9c](https://github.com/FallDownTheSystem/ui-sdk-table/commit/c8fff9c93dadc228bd214130bbb86cbb6400aa55))
* sizes after the fixes of the column window and the load-more mode ([ee9b656](https://github.com/FallDownTheSystem/ui-sdk-table/commit/ee9b6563c13dc070de4945fafd215bf3fb378b35))
* the options that count for both say so, without a claim that each is read ([a742618](https://github.com/FallDownTheSystem/ui-sdk-table/commit/a742618604f131e175bec60822bc5d98bbc1dc7f))
* the pack and size checks read the types of every entry ([78b4064](https://github.com/FallDownTheSystem/ui-sdk-table/commit/78b40645a796ac7912d3d947f8f18aee89249805))
* which options count as new rows, as looks or for nothing, and what the view does not hear ([ad7b9d0](https://github.com/FallDownTheSystem/ui-sdk-table/commit/ad7b9d0479051dfce580c55fc97f0c7fc7b608d0))
* write the page Table layout of each package with presentation among the structure keys ([d2cd182](https://github.com/FallDownTheSystem/ui-sdk-table/commit/d2cd18275984e572d6943785bab3e8055d88f682))


### Miscellaneous

* give the elements entry a budget that one new slot does not break ([af1d0eb](https://github.com/FallDownTheSystem/ui-sdk-table/commit/af1d0eba59c62539b51fc021a5d4b807872a9a6f))
* raise the minor version for an incompatible change before 1.0 ([2f4e7c2](https://github.com/FallDownTheSystem/ui-sdk-table/commit/2f4e7c23c0def54f2b2d53823b298b5930c36e02))

## [0.2.13](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.12...v0.2.13) (2026-12-04)


### Bug Fixes

* keep both changes when two actions change a held key in one turn ([d7ee952](https://github.com/FallDownTheSystem/ui-sdk-table/commit/d7ee952a3cfb6ad927da29d242907e4214ebd838))

## [0.2.12](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.11...v0.2.12) (2026-12-03)


### Documentation

* center the status checkbox and its word in the slot props example ([4f9ed8b](https://github.com/FallDownTheSystem/ui-sdk-table/commit/4f9ed8b1622b75c017216e8b34537aad4e7f767e))
* give the examples' colors a dark pair ([4b98410](https://github.com/FallDownTheSystem/ui-sdk-table/commit/4b98410cd1466cdd03032fbef1fe11d0952f3404))
* readable demo colors in dark mode ([f973a5d](https://github.com/FallDownTheSystem/ui-sdk-table/commit/f973a5d13d10452bc9fee8cd1138f609403cf7b5))

## [0.2.11](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.10...v0.2.11) (2026-12-03)


### Features

* **core:** render helpers for table layout, slot props and structure snapshots ([90ed3d0](https://github.com/FallDownTheSystem/ui-sdk-table/commit/90ed3d07061d98e42243e5413036c4078a33a93a))


### Documentation

* a page for every behavior, with interactive examples throughout ([5bbdbe3](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5bbdbe3c1420b74436ca8a6035c5d9bf2468b769))

## [0.2.10](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.9...v0.2.10) (2026-12-02)


### Dependencies

* take UI SDK 0.1.0-beta.23 and the weekly updates ([c9933ba](https://github.com/FallDownTheSystem/ui-sdk-table/commit/c9933ba761287c5264eabe9636e93ad724b196c2))
* take vue-tsc 3.3.14 ([f079d04](https://github.com/FallDownTheSystem/ui-sdk-table/commit/f079d041712e60353acc699adfcdeffeeb78fcf6))

## [0.2.9](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.8...v0.2.9) (2026-11-29)


### Documentation

* load the WebMCP frame adapter without a version pin ([42a5029](https://github.com/FallDownTheSystem/ui-sdk-table/commit/42a502996c6ed61f15284c382772b3367b4d0a7a))

## [0.2.8](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.7...v0.2.8) (2026-11-29)


### Documentation

* add a WebMCP page that connects a terminal agent to a table in the browser ([4fffbc8](https://github.com/FallDownTheSystem/ui-sdk-table/commit/4fffbc8e21876848b21c0e4d09ac15f0b38761dc))
* configure the Cloudflare Worker for the docs domain ([578dc02](https://github.com/FallDownTheSystem/ui-sdk-table/commit/578dc0206432456c2ccbd46397336e439a2dccfa))
* describe automatic deployment to the production Worker ([7f20ea8](https://github.com/FallDownTheSystem/ui-sdk-table/commit/7f20ea8837e4d721432e972382534366f78df375))

## [0.2.7](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.6...v0.2.7) (2026-11-28)


### Features

* add native table adapters and guides for all five frameworks ([7855b92](https://github.com/FallDownTheSystem/ui-sdk-table/commit/7855b92b28520128f69b2ea6632293f9af057e09))


### Documentation

* the sink grid has four columns, two or one ([56e6d8d](https://github.com/FallDownTheSystem/ui-sdk-table/commit/56e6d8df00579827a41c9fa99f485286c92305f3))

## [0.2.6](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.5...v0.2.6) (2026-11-22)


### Bug Fixes

* a press in the pick mode picks or does nothing, and the table marks the cells of a reference ([5552e53](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5552e53cbb3e7e605e303362aae08682d8e007d4))

## [0.2.5](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.4...v0.2.5) (2026-11-22)


### Features

* pick cells with the arrow keys ([cdcf48b](https://github.com/FallDownTheSystem/ui-sdk-table/commit/cdcf48b25d9491226aa1b5df72ca53aa6f9cf087))

## [0.2.4](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.3...v0.2.4) (2026-11-22)


### Features

* hold formulas in the edit draft ([ea06c4b](https://github.com/FallDownTheSystem/ui-sdk-table/commit/ea06c4b34d3bd7ce4d78780fdfff1d33dc787ebf))


### Documentation

* turn off spellcheck in the formula writer, and start the help of a suggestion at the line start ([94607ab](https://github.com/FallDownTheSystem/ui-sdk-table/commit/94607ab580060daf37c01aa5811deac7e56a36e5))

## [0.2.3](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.2...v0.2.3) (2026-11-22)


### Features

* add the primitives for a formula writer ([f0cb4ea](https://github.com/FallDownTheSystem/ui-sdk-table/commit/f0cb4ea5fe73cc5d9981977b77a418362e683bdb))


### Documentation

* add the ui-sdk-table skill ([e07cc0e](https://github.com/FallDownTheSystem/ui-sdk-table/commit/e07cc0e22aa36791d1f14e6a87caa621645cf3e6))

## [0.2.2](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.1...v0.2.2) (2026-11-22)


### Bug Fixes

* export the format options, and point the Names lists at the reference ([ff8a6d2](https://github.com/FallDownTheSystem/ui-sdk-table/commit/ff8a6d21c95371c8207e2d8f70caa3dc0b10d54c))

## [0.2.1](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.2.0...v0.2.1) (2026-11-22)


### Features

* add 21 Excel functions to the formula engine ([2ad6c86](https://github.com/FallDownTheSystem/ui-sdk-table/commit/2ad6c8616064662fc94c8aef8ce61eaad35b0cfb))


### Documentation

* add a reference generated from the types ([5747280](https://github.com/FallDownTheSystem/ui-sdk-table/commit/57472807e2c0e43c4fc46f51ebc92d61845425bc))

## [0.2.0](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.1.3...v0.2.0) (2026-11-22)


### Features

* an entry mode for cell editing, and useEditDraft ([5b8d521](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5b8d5215bcdb406a4e05523a18f2c9bca5389aa6))


### Documentation

* add the guides of Build on it ([c9f6f80](https://github.com/FallDownTheSystem/ui-sdk-table/commit/c9f6f80efa2e1d011c2de2ea359e5930cd81884c))
* give the entry example the look of the other controls ([b99259c](https://github.com/FallDownTheSystem/ui-sdk-table/commit/b99259c0f86a7c23cca4dcc65d3049e2bb38e60e))

## [0.1.3](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.1.2...v0.1.3) (2026-11-22)


### Documentation

* clean up the look of the examples ([5494b4b](https://github.com/FallDownTheSystem/ui-sdk-table/commit/5494b4bc6f684bd15eccf649545b852f326379b5))
* no Finnish names of persons in example data ([9c7ceb2](https://github.com/FallDownTheSystem/ui-sdk-table/commit/9c7ceb20565822a2c403df0f3d82cc846ff6b0b8))
* say that the CI run of a release pull request fails without a job ([b7822e1](https://github.com/FallDownTheSystem/ui-sdk-table/commit/b7822e14532293f3cf16769ed4c0d89102143f24))

## [0.1.2](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.1.1...v0.1.2) (2026-11-22)


### Documentation

* add the guides of Data sheet ([11dcf87](https://github.com/FallDownTheSystem/ui-sdk-table/commit/11dcf8764c8d1e277832c8c4fc720e5dbec7332e))

## [0.1.1](https://github.com/FallDownTheSystem/ui-sdk-table/compare/v0.1.0...v0.1.1) (2026-11-22)


### Documentation

* add the guides of Using the table ([078305d](https://github.com/FallDownTheSystem/ui-sdk-table/commit/078305d145a559ec9286d2c21206856191528c53))
