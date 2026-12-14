

import DataTable from '../../../../components/common/DataTable'

function ActionButtons({ record, onEdit, onDelete }) {
  return (
    <div className="fl bank-account-actions">
      <button type="button" className="action-icon-btn" title="Edit"
        onClick={() => onEdit(record)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        </svg>
      </button>
      <button type="button" className="action-icon-btn delete-action"
        title="Delete" onClick={() => onDelete(record)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          strokeLinejoin="round">
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      </button>
    </div>
  )
}

export default function ShareCapitalTable({
  records = [],
  onEdit,
  onDelete,
}) {
  const columns = [
    'CAPITAL NAME',
    'SHORT NAME',
    'CAPITAL TYPE',
    'SHAREHOLDER',
    'NUMBER OF SHARES',
    'FACE VALUE',
    'OPENING BALANCE',
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record) => {
    const details = typeof record.details === 'object'
      ? record.details || {}
      : (() => {
          try {
            return JSON.parse(record.details || '{}')
          } catch {
            return {}
          }
        })()

    return [
      record.master_name,
      record.short_name || '-',
      details.capital_type || '-',
      details.shareholder_name || '-',
      details.number_of_shares || '-',
      details.face_value
        ? `₹${Number(details.face_value).toLocaleString('en-IN')}`
        : '-',
      `₹${Number(record.opening_balance || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
      })}`,
      <span className={`badge ${record.status === 'Active' ? 'success' : 'muted'}`}>
        {record.status || 'Active'}
      </span>,
      <ActionButtons
        record={record}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    ]
  })

  return (
    <div className="cd">
      {records.length === 0
        ? <div className="empty">No share capital records found.</div>
        : <DataTable columns={columns} rows={rows} />}
    </div>
  )
}
