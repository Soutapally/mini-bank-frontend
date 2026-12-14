
import DataTable from '../../../../components/common/DataTable'
import { Pencil, Trash2 } from 'lucide-react'

export default function FixedAssetTable({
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
    'ASSET CODE',
    'PURCHASE DATE',
    'PURCHASE COST',
    'DEPRECIATION METHOD',
    'USEFUL LIFE',
    'ACCUMULATED DEPRECIATION',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = getDetails(record)

    return [
      record.master_name,
      details.asset_code || '-',
      details.purchase_date || '-',
      `₹${Number(details.purchase_cost || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
      })}`,
      details.depreciation_method || '-',
      details.useful_life ? `${details.useful_life} years` : '-',
      `₹${Number(details.accumulated_depreciation || 0).toLocaleString('en-IN', {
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
        <div className="empty">No fixed asset records found.</div>
      ) : (
        <DataTable columns={columns} rows={rows} />
      )}
    </div>
  )
}
