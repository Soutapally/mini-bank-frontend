
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../../api/client'
import PageHeader from '../../../../components/common/PageHeader'
import DataTable from '../../../../components/common/DataTable'

const CATEGORY = 'interest-on-deposits'

const INITIAL_FORM = {
  master_name: '',
  short_name: '',
  description: '',
}

export default function InterestOnDeposits() {
  const [records, setRecords] = useState([])
  const [form, setForm] = useState(INITIAL_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)

      const response = await api(
        `/expense-accounts?category=${CATEGORY}`
      )

      setRecords(response.records || [])
    } catch (error) {
      console.error('Failed to load expense accounts:', error)
      alert(error.message || 'Failed to load expense accounts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setForm(INITIAL_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const handleAdd = () => {
    setForm(INITIAL_FORM)
    setEditingId(null)
    setShowForm(true)
  }

  const handleEdit = (record) => {
    setForm({
      master_name: record.master_name || '',
      short_name: record.short_name || '',
      description: record.description || '',
    })

    setEditingId(record.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.master_name.trim()) {
      alert('Please enter expense account name')
      return
    }

    try {
      setSaving(true)

      const payload = {
  category: CATEGORY,
  ...form,
}

const response = editingId
  ? await api(`/expense-accounts/${editingId}`, {
      method: 'PUT',
      body: payload,
    })
  : await api('/expense-accounts', {
      method: 'POST',
      body: payload,
    })

      alert(
        response.message ||
        (editingId ? 'Updated successfully' : 'Created successfully')
      )

      resetForm()
      await loadRecords()
    } catch (error) {
      console.error('Failed to save expense account:', error)
      alert(error.message || 'Failed to save expense account')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${record.master_name}"?`
    )

    if (!confirmed) return

    try {
      const response = await api(
        `/expense-accounts/${record.id}`,
        { method: 'DELETE' }
      )

      alert(response.message || 'Expense account deactivated')
      await loadRecords()
    } catch (error) {
      console.error('Failed to deactivate expense account:', error)
      alert(error.message || 'Failed to deactivate expense account')
    }
  }

const handleStatusChange = async (record) => {
  try {
    await api(`/expense-accounts/${record.id}`, {
      method: 'PUT',
      body: {
        category: CATEGORY,
        master_name: record.master_name,
        short_name: record.short_name,
        description: record.description,
        status: record.status === 'Active' ? 'Inactive' : 'Active',
      },
    })

    await loadRecords()
  } catch (error) {
    alert(error.message || 'Failed to update status')
  }
}
  const filteredRecords = records.filter((record) =>
    [
      record.master_name,
      record.short_name,
      record.description,
    ].some((value) =>
      String(value || '').toLowerCase().includes(search.toLowerCase())
    )
  )

  const columns = [
    'EXPENSE ACCOUNT',
    'SHORT NAME',
    'DESCRIPTION',
    'STATUS',
    'ACTIONS',
  ]

  const rows = filteredRecords.map((record) => [
    record.master_name,
    record.short_name || '-',
    record.description || '-',
    <span
      className={`status-badge ${
        record.status === 'Active' ? 'active' : 'inactive'
      }`}
    >
      {record.status}
    </span>,
    <div className="fl bank-account-actions" key={record.id}>
      <button
        type="button"
        className="action-icon-btn"
        title="Edit"
        onClick={() => handleEdit(record)}
      >
        ✏️
      </button>

      <button
        type="button"
        className="action-icon-btn"
        title={record.status === 'Active' ? 'Deactivate' : 'Activate'}
        onClick={() => handleStatusChange(record)}
      >
        {record.status === 'Active' ? '⏸️' : '▶️'}
      </button>

      <button
        type="button"
        className="action-icon-btn delete-action"
        title="Delete"
        onClick={() => handleDelete(record)}
      >
        🗑️
      </button>
    </div>,
  ])

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Profit & Loss / Expenses"
        title="Interest On Deposits"
        subtitle="Manage Interest On Deposits expense accounts"
      />

      <div className="cd m">

        {!showForm && (
          <>
            <div className="fl m" style={{ justifyContent: 'space-between' }}>
              <input
                type="text"
                placeholder="Search expense accounts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <button
                type="button"
                className="btn p"
                onClick={handleAdd}
              >
                + Add Expense Account
              </button>
            </div>

            {loading ? (
              <div className="empty">Loading expense accounts...</div>
            ) : filteredRecords.length === 0 ? (
              <div className="empty">
                No expense accounts found.
              </div>
            ) : (
              <DataTable
                columns={columns}
                rows={rows}
              />
            )}
          </>
        )}

        {showForm && (
          <div className="cd m">
            <h3>
              {editingId ? 'Edit Expense Account' : 'Add Expense Account'}
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">

                <div>
                  <label>Expense Account Name *</label>
                  <input
                    type="text"
                    name="master_name"
                    value={form.master_name}
                    onChange={handleChange}
                    placeholder="Enter expense account name"
                    required
                  />
                </div>

                <div>
                  <label>Short Name</label>
                  <input
                    type="text"
                    name="short_name"
                    value={form.short_name}
                    onChange={handleChange}
                    placeholder="Enter short name"
                  />
                </div>

                <div>
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter description"
                    rows="3"
                  />
                </div>

              </div>

              <div className="fl m">
                <button
                  type="submit"
                  className="btn p"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Expense Account'
                      : 'Save Expense Account'}
                </button>

                <button
                  type="button"
                  className="btn"
                  onClick={() => setForm(INITIAL_FORM)}
                >
                  Reset
                </button>

                <button
                  type="button"
                  className="btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </>
  )
}
