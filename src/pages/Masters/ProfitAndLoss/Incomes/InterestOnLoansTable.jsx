
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function InterestOnLoansTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    '#',
    'ACCOUNT NAME',
    'ACCOUNT CODE',
    'DESCRIPTION',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record, index) => [
    index + 1,
    record.account_name || '-',
    record.account_code || '-',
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
  ])

  return (
    <div className="cd">
      {records.length === 0 ? (
        <div className="empty">
          No interest accounts found.
        </div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
