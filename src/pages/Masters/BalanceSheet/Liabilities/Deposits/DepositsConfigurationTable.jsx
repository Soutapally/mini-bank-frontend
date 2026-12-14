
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

export default function DepositsConfigurationTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    'DEPOSIT TYPE',
    'INTEREST RATE',
    'DEPOSIT INTEREST ACCOUNT',
    'INTEREST PAYABLE ACCOUNT',
    'FREE CLOSING %',
    'FREE CLOSING ACCOUNT',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = getDetails(record)

    return [
      details.deposit_type || '-',
      details.deposit_interest_rate
        ? `${details.deposit_interest_rate}%`
        : '-',
      details.deposit_interest_account || '-',
      details.interest_payable_account || '-',
      details.free_closing_percentage !== ''
        && details.free_closing_percentage != null
        ? `${details.free_closing_percentage}%`
        : '-',
      details.free_closing_account || '-',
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
        ? <div className="empty">No deposit configurations found.</div>
        : <DataTable columns={columns} rows={rows} />}
    </div>
  )
}
