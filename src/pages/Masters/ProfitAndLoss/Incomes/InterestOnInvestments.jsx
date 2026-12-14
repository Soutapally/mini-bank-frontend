
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../../api/client'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import InterestOnInvestmentsTable from './InterestOnInvestmentsTable'

const CATEGORY = 'interest-on-investments'

const INITIAL_FORM = {
  account_name: '',
  account_code: '',
  description: '',
  opening_balance: '0',
  interest_rate: '',
  calculation_method: '',
  status: 'Active',
}

export default function InterestOnInvestments() {
  const [form, setForm] = useState({ ...INITIAL_FORM })
  const [records, setRecords] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Load investment interest records
  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)

      const response = await api('/income-accounts')

      const data = Array.isArray(response)
        ? response
        : response.records || []

      setRecords(
        data.filter(
          (record) => record.category === CATEGORY
        )
      )
    } catch (err) {
      console.error('Failed to load investment records:', err)
      setError(err.message || 'Failed to load records')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Reset form
  const resetForm = () => {
    setForm({ ...INITIAL_FORM })
    setEditingId(null)
    setError('')
    setShowForm(false)
  }

  // Save / Update
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')

    if (!form.account_name.trim()) {
      setError('Account name is required')
      return
    }

    if (!form.account_code.trim()) {
      setError('Account code is required')
      return
    }

    if (
      form.interest_rate === '' ||
      Number(form.interest_rate) < 0 ||
      !Number.isFinite(Number(form.interest_rate))
    ) {
      setError('Please enter a valid interest rate')
      return
    }

    if (!form.calculation_method) {
      setError('Please select calculation method')
      return
    }

    const payload = {
      account_name: form.account_name.trim(),
      account_code: form.account_code.trim(),
      description: form.description.trim() || null,
      category: CATEGORY,
      master_name: form.account_name.trim(),
      short_name: form.account_code.trim(),
      opening_balance: Number(form.opening_balance || 0),
      status: form.status,
      details: {
        interest_rate: Number(form.interest_rate),
        calculation_method: form.calculation_method,
      },
    }

    try {
      setSaving(true)

      if (editingId) {
        await api(`/income-accounts/${editingId}`, {
          method: 'PUT',
          body: payload,
        })
      } else {
        await api('/income-accounts', {
          method: 'POST',
          body: payload,
        })
      }

      resetForm()
      await loadRecords()
    } catch (err) {
      console.error('Failed to save investment interest:', err)
      setError(err.message || 'Failed to save record')
    } finally {
      setSaving(false)
    }
  }

  // Edit record
  const handleEdit = (record) => {
    let details = record.details || {}

    if (typeof details === 'string') {
      try {
        details = JSON.parse(details)
      } catch {
        details = {}
      }
    }

    setForm({
      account_name: record.account_name || record.master_name || '',
      account_code: record.account_code || record.short_name || '',
      description: record.description || '',
      opening_balance: String(record.opening_balance ?? 0),
      interest_rate: String(details.interest_rate ?? ''),
      calculation_method: details.calculation_method || '',
      status: record.status || 'Active',
    })

    setEditingId(record.id)
    setShowForm(true)
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Delete record
  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${record.account_name}"?`
    )

    if (!confirmed) return

    try {
      await api(`/income-accounts/${record.id}`, {
        method: 'DELETE',
      })

      await loadRecords()
    } catch (err) {
      console.error('Failed to delete record:', err)
      setError(err.message || 'Failed to delete record')
    }
  }

  // Search
  const filteredRecords = records.filter((record) => {
    const details = typeof record.details === 'string'
      ? (() => {
          try {
            return JSON.parse(record.details)
          } catch {
            return {}
          }
        })()
      : record.details || {}

    const searchText = [
      record.account_name,
      record.account_code,
      record.description,
      details.interest_rate,
      details.calculation_method,
    ].join(' ').toLowerCase()

    return searchText.includes(search.toLowerCase())
  })

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Profit & Loss / Incomes"
        title="Interest On Investments"
        subtitle="Manage interest on investments accounts"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              setForm({ ...INITIAL_FORM })
              setEditingId(null)
              setError('')
              setShowForm(true)
            }}
          >
            + Add Investment
          </button>
        }
      />

      {/* Add / Edit Form */}
      {showForm && (
        <div className="cd m">
          <h3>
            {editingId
              ? 'Edit Interest On Investments'
              : 'Add Interest On Investments'}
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
                <label>Account Code *</label>
                <input
                  type="text"
                  name="account_code"
                  value={form.account_code}
                  onChange={handleChange}
                  placeholder="Enter account code"
                  required
                />
              </div>

              <div>
                <label>Interest Rate (%) *</label>
                <input
                  type="number"
                  name="interest_rate"
                  min="0"
                  step="0.01"
                  value={form.interest_rate}
                  onChange={handleChange}
                  placeholder="Enter interest rate"
                  required
                />
              </div>

              <div>
                <label>Calculation Method *</label>
                <select
                  name="calculation_method"
                  value={form.calculation_method}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Calculation Method</option>
                  <option value="Simple Interest">Simple Interest</option>
                  <option value="Compound Interest">Compound Interest</option>
                </select>
              </div>

              <div>
                <label>Opening Balance</label>
                <input
                  type="number"
                  name="opening_balance"
                  min="0"
                  step="0.01"
                  value={form.opening_balance}
                  onChange={handleChange}
                  placeholder="Enter opening balance"
                />
              </div>

              <div>
                <label>Status *</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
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

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="fl m">
              <button
                type="submit"
                className="btn p"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Details'
                    : 'Save Details'}
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => setForm({ ...INITIAL_FORM })}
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

      {/* Search */}
      <div className="cd m">
        <FilterBar
          placeholder="Search investment accounts..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {/* Records Table */}
      <InterestOnInvestmentsTable
        records={filteredRecords}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  )
}
