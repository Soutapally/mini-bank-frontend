
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import ReserveAndSurplusTable from './ReserveAndSurplusTable'

const CATEGORY = 'reserve-and-surplus'

const INITIAL_FORM = {
  master_name: '',
  short_name: '',
  reserve_type: 'General Reserve',
  financial_year: '',
  reserve_amount: '',
  opening_balance: '',
  description: '',
  status: 'Active',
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

export default function ReserveAndSurplusForm() {
  const {
    liabilities = [],
    loadLiabilities,
    addLiability,
    updateLiability,
    deleteLiability,
  } = useApp()

  const [form, setForm] = useState(INITIAL_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadLiabilities(CATEGORY)
  }, [loadLiabilities])

  const records = useMemo(() => {
    return liabilities.filter((item) => {
      const details = getDetails(item)
      const searchText = [
        item.master_name,
        item.short_name,
        details.reserve_type,
        details.financial_year,
      ].join(' ').toLowerCase()

      return item.category === CATEGORY &&
        searchText.includes(search.toLowerCase())
    })
  }, [liabilities, search])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(INITIAL_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (record) => {
    const details = getDetails(record)

    setForm({
      master_name: record.master_name || '',
      short_name: record.short_name || '',
      reserve_type: details.reserve_type || 'General Reserve',
      financial_year: details.financial_year || '',
      reserve_amount: details.reserve_amount || '',
      opening_balance: record.opening_balance ?? '',
      description: record.description || '',
      status: record.status || 'Active',
    })

    setEditingId(record.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    const payload = {
      category: CATEGORY,
      master_name: form.master_name.trim(),
      short_name: form.short_name,
      description: form.description,
      opening_balance: Number(form.opening_balance || 0),
      status: form.status,
      details: {
        reserve_type: form.reserve_type,
        financial_year: form.financial_year,
        reserve_amount: form.reserve_amount,
      },
    }

    try {
      const success = editingId
        ? await updateLiability(editingId, payload)
        : await addLiability(payload)

      if (success) resetForm()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record) => {
    if (!window.confirm(`Delete "${record.master_name}"?`)) return
    await deleteLiability(record.id, CATEGORY)
  }

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Balance Sheet / Liabilities / Reserve & Surplus"
        title="Reserve & Surplus"
        subtitle="Manage business reserves and retained earnings"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
          >
            + Add Reserve
          </button>
        }
      />

      {showForm && (
        <div className="cd">
          <h3>{editingId ? 'Edit Reserve' : 'Add Reserve'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Reserve Name *
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter reserve name"
                />
              </label>

              <label>
                Short Name
                <input
                  name="short_name"
                  value={form.short_name}
                  onChange={handleChange}
                  placeholder="Enter short name"
                />
              </label>

              <label>
                Reserve Type *
                <select
                  name="reserve_type"
                  value={form.reserve_type}
                  onChange={handleChange}
                  required
                >
                  <option>General Reserve</option>
                  <option>Capital Reserve</option>
                  <option>Revaluation Reserve</option>
                  <option>Retained Earnings</option>
                  <option>Other Reserve</option>
                </select>
              </label>

              <label>
                Financial Year
                <input
                  name="financial_year"
                  value={form.financial_year}
                  onChange={handleChange}
                  placeholder="Example: 2026-2027"
                />
              </label>

              <label>
                Reserve Amount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="reserve_amount"
                  value={form.reserve_amount}
                  onChange={handleChange}
                />
              </label>

              <label>
                Opening Balance (₹) *
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="opening_balance"
                  value={form.opening_balance}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>

              <label className="full-width">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                />
              </label>
            </div>

            <div className="fl">
              <button className="btn p" type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Save'}
              </button>
              <button
                className="btn"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <FilterBar
        placeholder="Search reserves and surplus..."
        search={search}
        onSearch={setSearch}
      />

      <ReserveAndSurplusTable
        records={records}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  )
}
