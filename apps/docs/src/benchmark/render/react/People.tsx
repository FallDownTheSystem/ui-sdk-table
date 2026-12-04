import { useState } from 'react'
import { applyEdits } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/react/reference'
import { people, sceneProps, type Person } from '../scenario'

export default function People() {
	const [rows, setRows] = useState<readonly Person[]>(people)
	return (
		<div className="scroller render-frame">
			<Table
				{...sceneProps}
				rows={rows}
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
