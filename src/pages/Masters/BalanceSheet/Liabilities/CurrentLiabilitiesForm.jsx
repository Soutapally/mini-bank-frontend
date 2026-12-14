
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import CurrentLiabilitiesTable from './CurrentLiabilitiesTable'

const CATEGORY = 'current-liabilities'

const INITIAL_FORM = {
  master_name: '',
  short_name: '',
  liability_type: 'Outstanding Expenses',
  party_name: '',
  reference_number: '',
  liability_date: '',
  due_date: '',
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

export default function CurrentLiabilitiesForm() {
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
        details.liability_type,
        details.party_name,
        details.reference_number,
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
      liability_type: details.liability_type || 'Outstanding Expenses',
      party_name: details.party_name || '',
      reference_number: details.reference_number || '',
      liability_date: details.liability_date || '',
      due_date: details.due_date || '',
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
        liability_type: form.liability_type,
        party_name: form.party_name,
        reference_number: form.reference_number,
        liability_date: form.liability_date,
        due_date: form.due_date,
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
        breadcrumb="Masters / Balance Sheet / Liabilities / Current Liabilities"
        title="Current Liabilities"
        subtitle="Manage short-term liabilities payable within the operating cycle"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
          >
            + Add Current Liability
          </button>
        }
      />

      {showForm && (
        <div className="cd">
          <h3>{editingId ? 'Edit Current Liability' : 'Add Current Liability'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Liability Name *
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter liability name"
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
                Liability Type *
                <select
                  name="liability_type"
                  value={form.liability_type}
                  onChange={handleChange}
                  required
                >
                  <option>Outstanding Expenses</option>
                  <option>Salaries Payable</option>
                  <option>Taxes Payable</option>
                  <option>Interest Payable</option>
                  <option>Short-term Provisions</option>
                  <option>Other Current Liability</option>
                </select>
              </label>

              <label>
                Party / Payee Name
                <input
                  name="party_name"
                  value={form.party_name}
                  onChange={handleChange}
                  placeholder="Enter party or payee name"
                />
              </label>

              <label>
                Reference Number
                <input
                  name="reference_number"
                  value={form.reference_number}
                  onChange={handleChange}
                  placeholder="Enter reference number"
                />
              </label>

              <label>
                Liability Date
                <input
                  type="date"
                  name="liability_date"
                  value={form.liability_date}
                  onChange={handleChange}
                />
              </label>

              <label>
                Due Date
                <input
                  type="date"
                  name="due_date"
                  value={form.due_date}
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
                  placeholder="Enter liability description"
                />
              </label>
            </div>

            <div className="fl">
              <button className="btn p" type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Save'}
              </button>
              <button className="btn" type="button" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <FilterBar
        placeholder="Search current liabilities..."
        search={search}
        onSearch={setSearch}
      />

      <CurrentLiabilitiesTable
        records={records}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  )
}
