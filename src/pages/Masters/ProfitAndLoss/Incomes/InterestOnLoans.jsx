
import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import InterestOnLoansTable from './InterestOnLoansTable'
import { api } from '../../../../api/client'

const initialForm = {
  account_name: '',
  account_code: '',
  description: '',
  status: 'Active',
}

const API_ENDPOINT = '/income-accounts'

export default function InterestOnLoans() {
  const [form, setForm] = useState(initialForm)
  const [records, setRecords] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api(API_ENDPOINT)

      setRecords(Array.isArray(response) ? response : response.records || [])
    } catch (err) {
      setError(err.message || 'Failed to load interest accounts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  const filteredRecords = useMemo(() => {
    const searchText = search.toLowerCase()

    return records.filter((record) =>
      [
        record.account_name,
        record.account_code,
        record.description,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchText)
    )
  }, [records, search])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.account_name.trim()) {
      setError('Account name is required')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        account_name: form.account_name.trim(),
        account_code: form.account_code.trim(),
        description: form.description.trim(),
        status: form.status,
      }

      if (editingId) {
        await api(`${API_ENDPOINT}/${editingId}`, {
          method: 'PUT',
          body: payload,
        })
      } else {
        await api(API_ENDPOINT, {
          method: 'POST',
          body: payload,
        })
      }

      handleCancel()
      await loadRecords()
    } catch (err) {
      setError(err.message || 'Failed to save interest account')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (record) => {
    setEditingId(record.id)

    setForm({
      ...initialForm,
      ...record,
    })

    setShowForm(true)
    setError('')
  }

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Deactivate "${record.account_name}"?`
    )

    if (!confirmed) return

    try {
      setError('')

      await api(`${API_ENDPOINT}/${record.id}`, {
        method: 'DELETE',
      })

      await loadRecords()
    } catch (err) {
      setError(err.message || 'Failed to deactivate interest account')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
    setError('')
  }

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Profit & Loss / Incomes / Interest On Loans"
        title="Interest On Loans"
        subtitle="Manage interest income accounts"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              setEditingId(null)
              setForm(initialForm)
              setError('')
              setShowForm(true)
            }}
          >
            + Add Interest Account
          </button>
        }
      />

      {error && (
        <div className="error-message m">
          {error}
        </div>
      )}

      {showForm && (
        <div className="cd m">
          <h3>
            {editingId ? 'Edit Interest Account' : 'Add Interest Account'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label>Account Name *</label>
                <input
                  type="text"
                  name="account_name"
                  value={form.account_name}
                  onChange={handleChange}
                  placeholder="Enter account name"
                  required
                />
              </div>

              <div>
                <label>Account Code</label>
                <input
                  type="text"
                  name="account_code"
                  value={form.account_code}
                  onChange={handleChange}
                  placeholder="Enter account code"
                />
              </div>

              <div>
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="full-width">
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
                    ? 'Update Account'
                    : 'Save Account'}
              </button>

              <button
                type="button"
                className="btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="cd m">
        <FilterBar
          placeholder="Search interest accounts..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <div className="cd m">Loading interest accounts...</div>
      ) : (
        <InterestOnLoansTable
          records={filteredRecords}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
