
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function BankAccountsTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    'ACCOUNT NAME',
    'BANK NAME',
    'ACCOUNT NUMBER',
    'BRANCH',
    'IFSC CODE',
    'OPENING BALANCE',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record) => [
    record.master_name,
    record.bank_name || '-',
    record.account_number || '-',
    record.branch_name || '-',
    record.ifsc_code || '-',
    `₹${Number(record.opening_balance || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
    })}`,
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
  ])

  return (
    <div className="cd">
      {records.length === 0 ? (
        <div className="empty">
          No bank account records found.
        </div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
