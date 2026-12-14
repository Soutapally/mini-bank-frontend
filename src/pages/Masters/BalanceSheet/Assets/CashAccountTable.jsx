
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function CashAccountTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    'ACCOUNT NAME',
    'SHORT NAME',
    'OPENING BALANCE',
    'DESCRIPTION',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record) => [
    record.master_name,
    record.short_name || '-',
    `₹${Number(record.opening_balance || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
    })}`,
    record.description || '-',
    <span className={`badge ${
      record.status === 'Active' ? 'success' : 'muted'
    }`}>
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
        <div className="empty">No cash account records found.</div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
