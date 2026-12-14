
import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import InterestOnOthersTable from './InterestOnOthersTable'
import { api } from '../../../../api/client'

const API_ENDPOINT = '/income-accounts'
const CATEGORY = 'interest-on-others'

const initialForm = {
  account_name: '',
  account_code: '',
  interest_rate: '',
  calculation_method: '',
  interest_frequency: '',
  effective_date: '',
  status: 'Active',
  description: '',
}

const getDetails = (record) => {
  if (!record?.details) return {}

  if (typeof record.details === 'object') return record.details

  try {
    return JSON.parse(record.details)
  } catch {
    return {}
  }
}

export default function InterestOnOthers() {
  const [form, setForm] = useState(initialForm)
  const [records, setRecords] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Load records
  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api(
        `${API_ENDPOINT}?category=${CATEGORY}`
      )

      setRecords(
        Array.isArray(response)
          ? response
          : response.records || []
      )
    } catch (err) {
      setError(err.message || 'Failed to load Interest On Others')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  // Search
  const filteredRecords = useMemo(() => {
    const searchText = search.toLowerCase()

    return records.filter((record) => {
      const details = getDetails(record)

      return [
        record.master_name,
        record.short_name,
        record.description,
        record.status,
        details.interest_rate,
        details.calculation_method,
        details.interest_frequency,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchText)
    })
  }, [records, search])

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Add / Update
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.account_name.trim()) {
      setError('Account name is required')
      return
    }

    try {
      setSaving(true)
      setError('')

      // Standard master fields
      const payload = {
        category: CATEGORY,
        master_name: form.account_name.trim(),
        short_name: form.account_code.trim() || null,
        account_name: form.account_name.trim(),
        account_code: form.account_code.trim() || null,
        description: form.description.trim() || null,
        opening_balance: 0,
        status: form.status,

        // Interest-specific fields are stored in JSON
        details: {
          interest_rate: form.interest_rate
            ? Number(form.interest_rate)
            : null,
          calculation_method: form.calculation_method,
          interest_frequency: form.interest_frequency,
          effective_date: form.effective_date || null,
        },
      }

      console.log('Interest On Others payload:', payload)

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

      await loadRecords()
      handleCancel()

    } catch (err) {
      console.error('Interest On Others save error:', err)
      setError(err.message || 'Failed to save Interest On Others')
    } finally {
      setSaving(false)
    }
  }

  // Edit
  const handleEdit = (record) => {
    const details = getDetails(record)

    setEditingId(record.id)

    setForm({
      account_name: record.master_name || record.account_name || '',
      account_code: record.short_name || record.account_code || '',
      interest_rate: details.interest_rate ?? '',
      calculation_method: details.calculation_method || '',
      interest_frequency: details.interest_frequency || '',
      effective_date: details.effective_date
        ? String(details.effective_date).slice(0, 10)
        : '',
      status: record.status || 'Active',
      description: record.description || '',
    })

    setShowForm(true)
    setError('')
  }

  // Delete
  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Deactivate "${record.master_name}"?`
    )

    if (!confirmed) return

    try {
      await api(`${API_ENDPOINT}/${record.id}`, {
        method: 'DELETE',
      })

      await loadRecords()
    } catch (err) {
      setError(err.message || 'Failed to deactivate account')
    }
  }

  // Cancel
  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setForm({ ...initialForm })
    setError('')
  }

  // Add
  const handleAdd = () => {
    setEditingId(null)
    setForm({ ...initialForm })
    setError('')
    setShowForm(true)
  }

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Profit & Loss / Incomes / Interest On Others"
        title="Interest On Others"
        subtitle="Manage interest income earned from other sources"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={handleAdd}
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
            {editingId ? 'Edit Interest On Others' : 'Add Interest On Others'}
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
                <label>Interest Rate (%)</label>
                <input
                  type="number"
                  name="interest_rate"
                  min="0"
                  step="0.01"
                  value={form.interest_rate}
                  onChange={handleChange}
                  placeholder="Enter interest rate"
                />
              </div>

              <div>
                <label>Interest Calculation</label>
                <select
                  name="calculation_method"
                  value={form.calculation_method}
                  onChange={handleChange}
                >
                  <option value="">Select Calculation</option>
                  <option value="Simple Interest">Simple Interest</option>
                  <option value="Compound Interest">Compound Interest</option>
                </select>
              </div>

              <div>
                <label>Interest Frequency</label>
                <select
                  name="interest_frequency"
                  value={form.interest_frequency}
                  onChange={handleChange}
                >
                  <option value="">Select Frequency</option>
                  <option value="Daily">Daily</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Half-Yearly">Half-Yearly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>

              <div>
                <label>Effective From</label>
                <input
                  type="date"
                  name="effective_date"
                  value={form.effective_date}
                  onChange={handleChange}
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
          placeholder="Search Interest On Others accounts..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <div className="cd m">
          Loading Interest On Others accounts...
        </div>
      ) : (
        <InterestOnOthersTable
          records={filteredRecords}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
