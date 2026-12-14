
import DataTable from '../../../../../components/common/DataTable'

function getDetails(record) {
  if (typeof record.details === 'object') return record.details || {}

  try {
    return JSON.parse(record.details || '{}')
  } catch {
    return {}
  }
}

function ActionButtons({ record, onEdit, onDelete }) {
  return (
    <div className="fl bank-account-actions">
      <button
        type="button"
        className="action-icon-btn"
        title="Edit"
        onClick={() => onEdit(record)}
      >
        ✏️
      </button>
      <button
        type="button"
        className="action-icon-btn delete-action"
        title="Delete"
        onClick={() => onDelete(record)}
      >
        🗑️
      </button>
    </div>
  )
}

export default function InterestRateDetailsTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    'INTEREST RATE',
    'YEAR',
    'MONTH',
    'DAYS',
    'WEF',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = getDetails(record)

    return [
      details.interest_rate != null
        ? `${details.interest_rate}%`
        : '-',
      details.year ?? '-',
      details.month ?? '-',
      details.days ?? '-',
      details.wef_date || '-',
      <ActionButtons
        key={record.id}
        record={record}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    ]
  })

  return (
    <div className="cd">
      {records.length === 0
        ? <div className="empty">No interest rate details found.</div>
        : <DataTable columns={columns} rows={rows} />}
    </div>
  )
}
