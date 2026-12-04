# @ui-sdk-table/vue

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/vue)](https://www.npmjs.com/package/@ui-sdk-table/vue) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/vue) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

The headless table for Vue: `Table`, its parts, slots, a `v-model` for each state, and `createTableController`. It renders a real `<table>` without any looks. A styled table is the work of the consumer, and is built on it.

`@ui-sdk-table/vue/reference` exports the complete `Table` layout. It uses the same parts and controller as a custom layout. The main `@ui-sdk-table/vue` entry still exports the same component.

```vue
<script setup lang="ts">
import { Table } from '@ui-sdk-table/vue/reference'
import type { ColumnDef } from '@ui-sdk-table/vue'

type Person = { id: string; name: string; team: string }
const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team' },
]
</script>

<template>
	<Table :rows="people" :columns="columns" aria-label="People" />
</template>
```

## Docs

The docs are at https://ui-sdk-table.fdts.dev/. The same pages ship in this package as Markdown in `docs`: start with `docs/llms.txt`, and `docs/README.md` lists every page.
