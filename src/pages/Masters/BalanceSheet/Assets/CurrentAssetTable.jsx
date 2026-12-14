
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function CurrentAssetTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const getDetails = (record) => {
    if (!record.details) return {}
    if (typeof record.details === 'object') return record.details

    try {
      return JSON.parse(record.details)
    } catch {
      return {}
    }
  }

  const columns = [
    'ASSET NAME',
    'ASSET TYPE',
    'REFERENCE NUMBER',
    'PARTY / CUSTOMER',
    'DUE DATE',
    'OPENING BALANCE',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = getDetails(record)

    return [
      record.master_name,
      details.asset_type || '-',
      details.reference_number || '-',
      details.party_name || '-',
      details.due_date || '-',
      `₹${Number(record.opening_balance || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
      })}`,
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
    ]
  })

  return (
    <div className="cd">
      {records.length === 0 ? (
        <div className="empty">No current asset records found.</div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
