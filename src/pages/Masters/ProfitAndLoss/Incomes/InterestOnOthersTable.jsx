
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

function getDetails(record) {
  if (!record?.details) return {}

  if (typeof record.details === 'object') return record.details

  try {
    return JSON.parse(record.details)
  } catch {
    return {}
  }
}

export default function InterestOnOthersTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    '#',
    'ACCOUNT NAME',
    'ACCOUNT CODE',
    'INTEREST RATE',
    'CALCULATION',
    'FREQUENCY',
    'EFFECTIVE FROM',
    'DESCRIPTION',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record, index) => {
    const details = getDetails(record)

    return [
      index + 1,
      record.master_name || '-',
      record.short_name || '-',
      details.interest_rate != null
        ? `${details.interest_rate}%`
        : '-',
      details.calculation_method || '-',
      details.interest_frequency || '-',
      details.effective_date
        ? String(details.effective_date).slice(0, 10)
        : '-',
      record.description || '-',
      record.status || 'Active',

      <div className="fl bank-account-actions" key={record.id}>
        <button
          type="button"
          className="action-icon-btn"
          title="Edit"
          onClick={() => onEdit(record)}
        >
          <Pencil size={18} />
        </button>

        <button
          type="button"
          className="action-icon-btn delete-action"
          title="Deactivate"
          onClick={() => onDelete(record)}
        >
          <Trash2 size={18} />
        </button>
      </div>,
    ]
  })

  return (
    <div className="cd">
      {records.length === 0 ? (
        <div className="empty">
          No Interest On Others records found.
        </div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
