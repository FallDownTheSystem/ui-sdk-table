import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const names = {
	react: 'React',
	svelte: 'Svelte',
	solid: 'Solid',
	angular: 'Angular',
	web: 'Web Components',
	vue: 'Vue',
}
type Adapter = keyof typeof names
const adapters = Object.keys(names) as Adapter[]
const packages = fileURLToPath(new URL('../../../../packages/', import.meta.url))
const core = (file: string) => join(packages, 'core/src', file)
const line = (s: string) => s.replace(/\s+/g, ' ').trim()
const inline = (s: string) => (s.includes('`') ? `\`\` ${s} \`\`` : `\`${s}\``)

function entries(adapter: Adapter) {
	const directory = join(packages, adapter)
	const manifest = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as {
		name: string
		exports: Record<string, string | { types: string; default?: string }>
	}
	return Object.entries(manifest.exports).map(([path, target]) => {
		// A standalone module names its built file and a declaration that exports nothing.
		const source = typeof target === 'string' ? target : (target.default ?? target.types)
		// The web browser bundles have side effects. Read their TS inputs even before the first build.
		const file =
			source.endsWith('.js') && adapter === 'web'
				? `src/${path.slice(2).replaceAll('/', '-')}.ts`
				: source
		return { path, name: manifest.name + path.slice(1), file: join(directory, file) }
	})
}

const conventions = {
	react: {
		root: 'The root entry exports `Table` as an alias for `TableRoot`. Compose its children yourself. The separate `/reference` entry exports a different `Table` that renders the complete structure.',
		content:
			'Pass React children, or a child function that receives the part state. Use `className` for a class. A `render` function must forward the supplied props and ref.',
		state:
			'Pass the current value as a prop and accept changes in `on<Key>Change(next, details)`. For example, pass `selected={selected}` and call your state setter from `onSelectedChange`. Call `details.cancel()` to refuse a proposed change.',
		reference:
			"The reference `TableProps<Row>` adds `slots`, a map of functions that return `ReactNode`. Use `slots.cell` for all cells or `slots['col-name']` for one column.",
	},
	solid: {
		root: 'The root entry exports `Table` as an alias for `TableRoot`. Supply the parts as JSX children. Import `Table` from `/reference` instead to generate the complete structure.',
		content:
			'Pass JSX or a child function that reads the part state. Keep signal reads inside reactive expressions. A `render` function can replace a native element if it forwards the supplied props.',
		state:
			'Read the current signal in the prop, for example `selected={selected()}`. Accept the proposed value with the signal setter in `onSelectedChange(next, details)`, or call `details.cancel()`.',
		reference:
			"The reference `TableProps<Row>` adds `slots`, a map of functions that return `JSX.Element`. Use `slots.cell` or a column-specific function such as `slots['col-name']`.",
	},
	svelte: {
		root: 'The root entry exports `Table` as an alias for `TableRoot`. Supply the parts yourself. The `/reference` entry exports a separate Svelte component named `Table` that generates the structure.',
		content:
			'Use a `children(state)` snippet to read the state of a part. The body snippet receives the visible rows and the header row count.',
		state:
			'Use `bind:selected` for two-way selection. An `onSelectedChange(next, details)` callback can call `details.cancel()` before the binding changes. For initial state without a binding, pass `defaultSelected`.',
		reference:
			'The reference `ReferenceProps<Row>` adds `snippets?: TableSnippets<Row>`. Define a named Svelte snippet, then pass it in `snippets`, for example `snippets={{ cell }}`. A snippet receives the same argument as its named content field below.',
	},
	angular: {
		root: 'The root entry exports `Table` as an alias for `TableRoot`, the directive for `<table uiTable>`. Write the elements of the parts inside it yourself. The separate `/reference` entry exports a component named `Table`, for `<table uiReferenceTable>`, that renders the complete structure.',
		content:
			'Each part is an attribute directive on an element that you write. Export it to a template variable to read its state, for example `#cell="uiTableCell"` and `cell.state().editing`. `TableBody` gives the visible rows and the header row count in `state()`, and `body()` of the root gives them with your row type. Add each directive to the `imports` of your component.',
		state:
			'Bind a signal with `[(selected)]="selected"`, or pass `[selected]` and accept the value in `(selectedChange)`. `(beforeSelectedChange)` runs first: `$event` holds the details of the change and the new `value`, and `$event.cancel()` refuses it. `(cellEdit)` emits the edits in `$event.value`, and a commit emits its details with `value`.',
		reference:
			'Fill a place with `<ng-template uiTableSlot="cell" let-cell>`, or a column-specific name such as `uiTableSlot="col-name"`. The directive is `TableSlot`. `let-cell` reads the argument named below. Pass your rows to `[uiTableSlotRows]` to give `cell.row` the type of your rows.',
	},
	web: {
		root: 'Call `defineTableElements()` to register `<ui-table>` and its parts. Compose their light DOM children yourself. Call `defineReferenceTable()` from `/reference` to register `<ui-reference-table>` with the complete structure.',
		content:
			'Set part coordinates as properties or attributes. Use `<ui-table-cell header>` for a header cell. Put an input inside `<ui-table-editor>` as its editing target.',
		state:
			'Assign arrays, objects and functions as JavaScript properties, not HTML strings. Listen on the element itself: `sortchange` does not bubble. Read `event.detail.value` and `event.detail.reason`. Call `event.preventDefault()` to refuse a cancelable change. For controlled state, assign the accepted value back to the property.',
		reference:
			"Set the `renderers` property of `ReferenceTableElement<Row>` to a map of functions. Return an `Element`, `Text`, string, `null` or `undefined`. Use `renderers.cell` or a more specific key such as `renderers['col-name']`.",
	},
	vue: {
		root: 'Use `TableRoot` for a composition that supplies its own parts. The root entry retains `Table` as the complete reference composition. The explicit `/reference` entry exports that same `Table`, not `TableRoot`.',
		content:
			'Use the default scoped slot of a part to read its state. The body slot receives the visible rows and the header row count.',
		state:
			'Bind a controlled model with `v-model:selected`. The reference emits `selectedChange(next, details)` first, then `update:selected` unless a listener calls `details.cancel()`. Use `@selected-change` in templates. See the full [Table props, events and slots](./reference-table.md).',
		reference:
			'The reference `TableProps<Row>`, `TableEmits` and `TableSlots<Row>` describe the props, emitted events and scoped slots. Supply `#cell` or a column-specific scoped slot such as `#col-name`.',
	},
}

function generate() {
	const byAdapter = new Map(adapters.map((adapter) => [adapter, entries(adapter)]))
	const program = ts.createProgram(
		[
			...Array.from(byAdapter.values())
				.flat()
				.map((entry) => entry.file),
			core('index.ts'),
			core('elements.ts'),
			core('reference.ts'),
		],
		{
			strict: true,
			skipLibCheck: true,
			noEmit: true,
			target: ts.ScriptTarget.ES2023,
			module: ts.ModuleKind.ESNext,
			moduleResolution: ts.ModuleResolutionKind.Bundler,
			allowImportingTsExtensions: true,
			types: [],
		},
	)
	const checker = program.getTypeChecker()
	const exportsOf = (file: string) => {
		const source = program.getSourceFile(file)
		const module = source && checker.getSymbolAtLocation(source)
		if (!module) throw new Error(`Cannot read exports from ${file}.`)
		return checker.getExportsOfModule(module)
	}
	const resolve = (symbol: ts.Symbol) =>
		symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
	const exported = (file: string, name: string) => {
		const symbol = exportsOf(file).find((item) => item.name === name)
		if (!symbol) throw new Error(`Missing ${name} in ${file}.`)
		return resolve(symbol)
	}
	const at = (s: ts.Symbol) => {
		const declaration = s.valueDeclaration ?? s.declarations?.[0]
		if (!declaration) throw new Error(`Missing declaration of ${s.name}.`)
		return declaration
	}
	const typeOf = (s: ts.Symbol) => checker.getTypeOfSymbolAtLocation(s, at(s))
	const fields = (file: string, name: string) =>
		checker.getDeclaredTypeOfSymbol(exported(file, name)).getProperties()
	const doc = (s: ts.Symbol) => line(ts.displayPartsToString(s.getDocumentationComment(checker)))
	const member = (s: ts.Symbol, mapped = false) => {
		const declaration = s.declarations?.[0]
		const type =
			!mapped && declaration && ts.isPropertySignature(declaration) && declaration.type
				? line(declaration.type.getText())
				: checker.typeToString(
						checker.getTypeOfSymbolAtLocation(
							s,
							declaration ?? at(exported(core('index.ts'), 'table')),
						),
						undefined,
						ts.TypeFormatFlags.NoTruncation,
					)
		return `- ${inline(s.name + (s.flags & ts.SymbolFlags.Optional ? '?' : ''))} (${inline(type)})${doc(s) ? `: ${doc(s)}` : ''}`
	}
	/** The outputs of the root directive, as a template names them. */
	const outputs = (file: string) =>
		fields(file, 'TableRoot').flatMap((s) => {
			const type = checker.typeToString(typeOf(s), undefined, ts.TypeFormatFlags.NoTruncation)
			const value = /^OutputEmitterRef<([\s\S]+)>$/.exec(type)?.[1]
			return value ? [`- ${inline(`(${s.name})`)} (${inline(value)}): ${doc(s)}`] : []
		})
	const options = fields(core('index.ts'), 'TableOptions')
	const table = exported(core('index.ts'), 'table')
	const slots = typeOf(table).getProperty('slots')
	if (!slots) throw new Error('Missing primitive slots.')
	const tags = typeOf(exported(core('elements.ts'), 'tableElements'))
	const parts = (adapter: Adapter) =>
		typeOf(slots)
			.getProperties()
			.flatMap((s) => {
				const name = s.name
				const decl = at(s)
				const inputs =
					ts.isPropertyAssignment(decl) && ts.isCallExpression(decl.initializer)
						? decl.initializer.typeArguments?.[0]
						: undefined
				const props = inputs
					? checker
							.getTypeFromTypeNode(inputs)
							.getProperties()
							.map(
								(p) =>
									`${p.name}${p.flags & ts.SymbolFlags.Optional ? '?' : ''}: ${checker.typeToString(typeOf(p))}`,
							)
							.join('; ')
					: ''
				const component =
					'Table' +
					name
						.split('-')
						.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
						.join('')
				const tag = tags.getProperty(name)
				if (!tag) throw new Error(`Missing tag for the ${name} part.`)
				const native = typeOf(tag)
				if (!native.isStringLiteral()) throw new Error(`Expected a tag name for ${name}.`)
				const label =
					adapter === 'web' ? (name === 'root' ? 'ui-table' : `ui-table-${name}`) : component
				const details = props ? ` Inputs: ${inline(props)}.` : ''
				const output = adapter === 'web' ? '' : ` → ${inline(`<${native.value}>`)}`
				const attribute = (name: string) =>
					adapter === 'angular'
						? ` Attribute: ${inline(name === 'TableRoot' ? 'uiTable' : `ui${name}`)}.`
						: ''
				return [
					`- ${inline(label)}${output}.${attribute(component)}${details}`,
					...(adapter !== 'web' && name === 'cell'
						? [
								`- \`TableHeaderCell\` → \`<th>\`.${attribute('TableHeaderCell')}${details} Set \`header\` for a column header.`,
							]
						: []),
				]
			})
	const ref = core('reference.ts')
	const content = checker.getDeclaredTypeOfSymbol(exported(ref, 'ReferenceSlots'))
	const argumentsByType = new Map<string, ts.Type>()
	const contentNames = [
		...checker
			.getIndexInfosOfType(content)
			.map(
				(info) =>
					[
						checker
							.typeToString(info.keyType)
							.replaceAll('`', '')
							.replace('${string}', '{column id}'),
						info.type,
					] as const,
			),
		...content.getProperties().map((s) => [s.name, typeOf(s)] as const),
	].map(([key, type]) => {
		const signature = checker.getNonNullableType(type).getCallSignatures()[0]
		if (!signature) throw new Error(`Missing reference content signature for ${key}.`)
		const arg = signature.getParameters()[0]
		if (!arg) return `- ${inline(key)}: no argument.`
		const argType = typeOf(arg)
		const argName = checker.typeToString(argType)
		argumentsByType.set(argName, argType)
		return `- ${inline(key)}: ${inline(argName)}.`
	})
	const pages = new Map<Adapter, string>()
	for (const [adapter, list] of byAdapter) {
		const spec = conventions[adapter]
		const root = list.find((e) => e.path === '.')
		if (!root) throw new Error(`Missing root entry for ${adapter}.`)
		const catalogue = list.flatMap((entry) => {
			const symbols = exportsOf(entry.file).toSorted((a, b) => a.name.localeCompare(b.name, 'en'))
			const exports = symbols.map((s) => {
				const target = resolve(s)
				// TypeScript knows the Svelte barrel's exported name but not the component implementation.
				const kind =
					target.flags & ts.SymbolFlags.Type && !(target.flags & ts.SymbolFlags.Value)
						? 'type'
						: 'value'
				return `- ${inline(s.name)} (${kind})`
			})
			return [
				`### ${entry.name}`,
				exports.length
					? exports.join('\n')
					: 'Side-effect import: registers the custom elements. No named exports.',
			]
		})
		const web = adapter === 'web'
		const vue = adapter === 'vue'
		const angular = adapter === 'angular'
		const callbacks = options.filter((s) => /^on[A-Z]/.test(s.name))
		const callbackNames = new Set(callbacks.map((s) => s.name))
		const events = web
			? fields(root.file, 'TableEvents').map((s) => member(s, true))
			: vue
				? fields(root.file, 'TableEmits').map((s) => member(s))
				: angular
					? outputs(root.file)
					: callbacks.map((s) => member(s))
		const page = [
			`# ${names[adapter]} API reference`,
			`Public imports, parts, state changes and content contracts for ${inline(root.name)}.`,
			'## Which Table do I import?',
			spec.root,
			'## Parts',
			spec.content,
			'Give the root an accessible name. Use stable row ids. Grid coordinates start at zero and include the header rows.',
			parts(adapter).join('\n'),
			'## Table options',
			web
				? 'Properties on `TableElement<Row>` and `ReferenceTableElement<Row>`; use `api`, not a `controller` property.'
				: vue
					? 'These are the shared options of the reference `TableProps<Row>`; the reference also accepts the attribute hooks below.'
					: angular
						? 'Each option is an input of `uiTable` and of `uiReferenceTable`, with the name of the option. A boolean input takes the bare attribute, such as `editable`. The reference also has the attribute hooks below as inputs.'
						: 'The root accepts `TableOptions<Row>` and native table props. The reference also accepts the attribute hooks below.',
			options
				.filter((s) => !callbackNames.has(s.name) && (!web || s.name !== 'controller'))
				.map((s) => member(s))
				.join('\n'),
			'## Models and change notifications',
			spec.state,
			'Use the `default` form for initial state without owner updates. A commit reports the end of an operation, not each intermediate change.',
			events.join('\n'),
			'## Reference content',
			spec.reference,
			'Column-specific keys take precedence over their generic counterparts. Each entry below names the argument, not the return type.',
			contentNames.join('\n'),
			...(vue
				? ['See the [scoped slot arguments](./reference-table.md#slot-props).']
				: Array.from(argumentsByType).flatMap(([name, type]) => [
						`### ${name.replace(/<.*>$/, '')}`,
						type
							.getProperties()
							.map((s) => member(s))
							.join('\n'),
					])),
			'### Attributes of generated elements',
			fields(ref, 'TableAttrsProps')
				.map((s) => member(s))
				.join('\n'),
			'## Controller and ref',
			web
				? 'On a connected `<ui-table>`, `element.api` exposes the following `TableElementApi` methods. A connected `<ui-reference-table>` additionally exposes `TableController`. Its `api` is undefined after disconnect.'
				: vue
					? 'Pass `createTableController()` as `controller`, or use `api` on the mounted reference component (`TableInstance<Row>`). The Vue controller can queue a subscription before mount.'
					: 'Pass one stable `createTableController()` result as `controller`. Call it after mount. Use `TableController` from `@ui-sdk-table/core` for the method signatures; a DOM ref is not a table controller.',
			...(web
				? [
						fields(root.file, 'TableElementApi')
							.map((s) => `- ${inline(s.name)}`)
							.join('\n'),
					]
				: []),
			'See the [controller methods](./reference-controller.md), [view fields](./reference-view.md), [column definitions](./reference-columns.md) and [messages](./reference-messages.md).',
			'## Optional modules',
			vue
				? 'Import formula helpers from `@ui-sdk-table/vue/formulas` and export writers from `@ui-sdk-table/vue/export`. The root also exports Vue composables, including `useEditDraft`, `useSelectionSummary`, `useTableView` and `useTableSearch`.'
				: `Import the formula engine from \`@ui-sdk-table/core/formulas\` and the export writers from \`@ui-sdk-table/core/export\`. ${inline(root.name)} has neither adapter subpath. Import shared row, format and formula types from \`@ui-sdk-table/core\` unless listed below.`,
			'## Public entries and exports',
			'Each heading is an import path. Use `import type` for a type-only export.',
			...catalogue,
		]
		pages.set(adapter, page.join('\n\n') + '\n')
	}
	return pages
}

// Keep the rendered text, not the compiler program and its framework type graphs.
let pages: ReturnType<typeof generate> | undefined
export function adapterReference(adapter: Adapter): string {
	pages ??= generate()
	const page = pages.get(adapter)
	if (!page) throw new Error(`Unknown adapter ${adapter}. Use ${adapters.join(', ')}.`)
	return page
}
