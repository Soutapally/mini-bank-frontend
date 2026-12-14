
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function LoansAndAdvancesTable({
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
    'LOAN NAME',
    'LOAN TYPE',
    'LOAN INTEREST RATE',
    'LOAN INTEREST ACCOUNT',
    'PENAL INTEREST TYPE',
    'PENAL INTEREST RATE',
    'PENAL INTEREST ACCOUNT',
    'DEPOSIT LOAN LIMIT',
    'CC LOAN MINIMUM TRANSACTION DAYS',
    'GUARANTOR LIMIT',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = getDetails(record)

    return [
      record.master_name || '-',
      details.loan_type || '-',
      details.loan_interest_rate !== '' &&
      details.loan_interest_rate != null
        ? `${details.loan_interest_rate}%`
        : '-',
      details.loan_interest_account || '-',
      details.penal_interest_type || '-',
      details.penal_interest_rate !== '' &&
      details.penal_interest_rate != null
        ? `${details.penal_interest_rate}%`
        : '-',
      details.penal_interest_account || '-',
      details.deposit_loan_limit !== '' &&
      details.deposit_loan_limit != null
        ? `₹${Number(details.deposit_loan_limit).toLocaleString('en-IN')}`
        : '-',
      details.cc_loan_minimum_transaction_days ?? '-',
      details.guarantor_limit ?? '-',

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
    <div className="cd">
      {records.length === 0 ? (
        <div className="empty">
          No loan and advance records found.
        </div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
