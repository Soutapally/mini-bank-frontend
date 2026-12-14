
import DataTable from '../../../../../components/common/DataTable'

function getDetails(record) {
  if (typeof record.details === 'object') return record.details || {}

  try {
    return JSON.parse(record.details || '{}')
  } catch {
    return {}
  }
}

function formatAmount(value) {
  if (value === '' || value == null) return '-'

  return `₹${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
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

export default function FlexibleDepositDetailsTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    'DEPOSIT AMOUNT',
    'INTEREST RATE',
    'YEAR',
    'MONTH',
    'DAYS',
    'MATURITY AMOUNT',
    'WEF',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = getDetails(record)

    return [
      formatAmount(details.deposit_amount),
      details.interest_rate != null
        ? `${details.interest_rate}%`
        : '-',
      details.year ?? '-',
      details.month ?? '-',
      details.days ?? '-',
      formatAmount(details.maturity_amount),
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
        ? <div className="empty">No flexible deposit details found.</div>
        : <DataTable columns={columns} rows={rows} />}
    </div>
  )
}
