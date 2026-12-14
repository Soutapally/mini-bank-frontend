
import { Pencil, Trash2 } from 'lucide-react'
import DataTable from '../../../../components/common/DataTable'

export default function InterestOnInvestmentsTable({
  records = [],
  loading = false,
  onEdit,
  onDelete,
}) {
  const parseDetails = (details) => {
    if (!details) return {}

    if (typeof details === 'object') return details

    try {
      return JSON.parse(details)
    } catch {
      return {}
    }
  }

  const columns = [
    '#',
    'ACCOUNT NAME',
    'ACCOUNT CODE',
    'DESCRIPTION',
    'INTEREST RATE (%)',
    'CALCULATION METHOD',
    'OPENING BALANCE',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record, index) => {
    const details = parseDetails(record.details)

    return [
      index + 1,
      record.account_name || record.master_name || '-',
      record.account_code || record.short_name || '-',
      record.description || '-',
      details.interest_rate != null
        ? `${details.interest_rate}%`
        : '-',
      details.calculation_method || '-',
      Number(record.opening_balance || 0).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
      }),
      <span
        className={`badge ${
          record.status === 'Active' ? 'success' : 'muted'
        }`}
      >
        {record.status || 'Active'}
      </span>,
      <div className="fl bank-account-actions">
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
    <div className="cd m">
      <div className="gm-table-header">
        <h3>Interest On Investments Records</h3>
        <span>{records.length} Records</span>
      </div>

      {loading ? (
        <div className="empty">
          Loading investment records...
        </div>
      ) : records.length === 0 ? (
        <div className="empty">
          No investment records found.
        </div>
      ) : (
        <div className="cd">
          <DataTable
            columns={columns}
            rows={rows}
          />
        </div>
      )}
    </div>
  )
}
