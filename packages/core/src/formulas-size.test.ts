import { expect, test } from 'vite-plus/test'

// The glue of the formulas in the main entry stays under `LIMIT`: everything
// that runs only with an engine lives in the entry `@ui-sdk-table/core/formulas`
// and comes in through the engine object. This builds the three entries as
// `docs/benchmarks.md` measures them ("Size of the build") and adds up the
// main entry and every chunk that it loads.

type Node = {
	execFileSync: (file: string, args: readonly string[], options: { cwd: string }) => unknown
	mkdtempSync: (prefix: string) => string
	existsSync: (path: string) => boolean
	readFileSync: (path: string, encoding: 'utf8') => string
	rmSync: (path: string, options: { recursive: true; force: true }) => void
	tmpdir: () => string
}

/**
 * The main entry and its chunks before the glue: the build before the fix of P2, in bytes,
 * 210 bytes of the number keyboard (`numberKeyboard`), 1,155 bytes of the entry mode
 * (`entry`), 2,501 bytes of the pick mode (`pickCells`, with a press that picks nothing) and
 * 1,673 bytes of a pick with the arrow keys (`movePick`), which are no glue of the formulas.
 * With the body slot's row and header reads alone, 165,337 bytes at de4857a become 165,422 (+85).
 * 6,438 bytes of the render helpers (`tableLayout`, the `*Props` builders, `structureSnapshot`,
 * `tableOwnedAttrs`) and of the check of a header group in `selectColumnCells`, which are no glue.
 * 1,002 bytes of the state of now for every key (`createHeldState`, and the actions that read it), which are no glue.
 * 4,773 bytes of the column window (`columnWindow`, its spacer slots and the plan of its parts), which are no glue.
 * 2,656 bytes of the rows that load while the person scrolls (`hasMore`, `onLoadMore`), which are no glue.
 * 19 bytes of the named factory of the api (`createTableApi`), which the type `TableApi` needs and which is no glue.
 * 26 bytes of an `aria-colspan` that stays the caller's where the column window cuts no cell (`callerAttrs` with `cut`), which are no glue.
 * 90 bytes of spacer keys that no column id meets (`spacerPrefix`), which are no glue.
 * 71 bytes of the tab stop that the column window keeps before the first focus (`tabStop`), which are no glue.
 * 12 bytes of the lower limit of an end of the rows that asks for more, which are no glue.
 * 291 bytes of the refusal of `hasMore` with a `page` of the table, which are no glue.
 * 29 bytes of the frames that the ask for more rows follows when they grow, which are no glue.
 * 180 bytes of the rows of an old list that ask nothing after a sort or a filter that the owner answers (`seen`, `stale`), which are no glue.
 * 482 bytes of the gaps of the column window that split where a header group ends (`splitGap`), which are no glue.
 * 409 bytes of `loadMore`, the method and the agent action that ask for more rows, which are no glue.
 * 384 bytes of the count of the options that the parts read (`presentation`), which `subscribe` leaves out, which are no glue.
 * 165 bytes of the cache of the columns and the rows for one state (`perState`), which are no glue.
 * Less 69 bytes: new options are compared with one set of options seen last (`REVISION_KEYS`),
 * and `presentation` leaves out `getRowId` and `canGroup`, which are no glue.
 * 214 bytes of the options that count as new rows or for nothing (`ROW_KEYS`, `UNSEEN`), of the copy of
 * the options seen last, and of the rows built again for a new `getChildren`, which are no glue.
 * 2,170 bytes of the state of now that only the code of a change reads (the store write and the
 * listeners of the owner on the store, the hold from the moment the owner is told until the turn
 * after the report ends, given back on a refusal or a throw, checked at each pass of options, the
 * reads for the caller of an action), which are no glue.
 * 1,227 bytes of the places of the screen inside an action (`places`, `layoutNow`, `nameShown`),
 * the values of `onCellEdit` held from the moment the listener is told them, the steps that a
 * listener records after the step of its report (`reporting`), and the move and the resize that
 * compute from the order and the widths of now, which are no glue.
 * 250 bytes of `createTableController`, which moved from the adapters into the core, which are no glue.
 * 204 bytes of the cell that a key moved to while it is not rendered (`waiting` of the grid), which are no glue.
 * 144 bytes of Home, End, Page Up and Page Down on the handle of a column (`RESIZE_KEYS`), which are no glue.
 */
const BEFORE = 174_319
/**
 * 12,000, 270 bytes for the shells of a formula writer (`getRangeAddress`, `getFormulaReferences`,
 * `getReferenceMarks`), and 70 for the reads without arguments with which the agent of UI SDK
 * checks `setCellFormula` and `setColumnFormula`.
 */
const LIMIT = 12_340

async function node(): Promise<Node> {
	// The core has no types of Node, so the modules are named at run time.
	const load = async (name: string): Promise<Record<string, unknown>> =>
		(await import(/* @vite-ignore */ `node:${name}`)) as Record<string, unknown>
	const [child, fs, os] = await Promise.all([load('child_process'), load('fs'), load('os')])
	return { ...child, ...fs, ...os } as unknown as Node
}

test('the main entry and its chunks grow by at most `LIMIT` over the build before the formulas', async () => {
	const { execFileSync, existsSync, mkdtempSync, readFileSync, rmSync, tmpdir } = await node()
	const out = mkdtempSync(`${tmpdir()}/formulas-size-`)
	try {
		// The tests run in the folder of the package, or in the root of the repository.
		const { process } = globalThis as unknown as { process: { cwd(): string; execPath: string } }
		const cwd = process.cwd()
		const root = existsSync(`${cwd}/packages/core`) ? `${cwd}/packages/core/` : `${cwd}/`
		execFileSync(
			process.execPath,
			[
				`${root}node_modules/vite-plus/bin/vp`,
				'pack',
				'src/index.ts',
				'src/export/index.ts',
				'src/formulas/index.ts',
				'--platform',
				'neutral',
				'--minify',
				'--out-dir',
				out,
			],
			{ cwd: root },
		)
		const seen = new Set<string>()
		const size = (file: string): number => {
			if (seen.has(file)) return 0
			seen.add(file)
			const text = readFileSync(`${out}/${file}`, 'utf8')
			let total = new TextEncoder().encode(text).length
			for (const match of text.matchAll(/from"\.\/([^"]+)"/g)) total += size(match[1] ?? '')
			return total
		}
		const main = size('index.js')
		expect(main - BEFORE).toBeLessThanOrEqual(LIMIT)
		// No text of the engine reaches the main entry.
		for (const file of seen) expect(readFileSync(`${out}/${file}`, 'utf8')).not.toMatch(/WEEKOF/)
	} finally {
		rmSync(out, { recursive: true, force: true })
	}
}, 60_000)
