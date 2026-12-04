import { useState } from 'react'
import { applyEdits } from 'ui-sdk-table-core'
import { Table } from 'ui-sdk-table-react/reference'
import { columns, LABEL, people, ROW_HEIGHT, type Person } from '../scenario'

export default function People() {
	const [rows, setRows] = useState<readonly Person[]>(people)
	return (
		<div className="scroller render-frame">
			<Table
				rows={rows}
				columns={columns}
				rowHeight={ROW_HEIGHT}
				rowWindow
				stickyHeader
				editable
				aria-label={LABEL}
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
