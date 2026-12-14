
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function InvestmentsTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const getDetails = (record) => {
    if (!record.details) return {}

    if (typeof record.details === 'object') {
      return record.details
    }

    try {
      return JSON.parse(record.details)
    } catch {
      return {}
    }
  }

  const columns = [
    '#',
    'BANK NAME',
    'INVESTMENT TYPE',
    'INVESTMENT INTEREST ACCOUNT',
    'ACTIONS',
  ]

  const rows = records.map((record, index) => {
    const details = getDetails(record)

    return [
      index + 1,

      record.bank_name || details.bank_name || '-',

      details.investment_type || '-',

      details.investment_interest_account ||
        record.master_name ||
        '-',

      <div
        key={`actions-${record.id}`}
        className="fl bank-account-actions"
      >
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
          title="Delete"
          onClick={() => onDelete(record)}
        >
          <Trash2 size={18} />
        </button>
      </div>,
    ]
  })

  return (
    <div className="cd">
      <div className="gm-table-header">
        <h3>Investment Records</h3>
        <span>{records.length} Records</span>
      </div>

      {records.length === 0 ? (
        <div className="empty">
          No investment records found.
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
        />
      )}
    </div>
  )
}
