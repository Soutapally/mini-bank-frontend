
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import ShareCapitalTable from './ShareCapitalTable'

const CATEGORY = 'share-capital'

const INITIAL_FORM = {
  master_name: '',
  short_name: '',
  capital_type: 'Equity Share Capital',
  shareholder_name: '',
  number_of_shares: '',
  face_value: '',
  issue_date: '',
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

export default function ShareCapitalForm() {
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
        details.capital_type,
        details.shareholder_name,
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
      capital_type: details.capital_type || 'Equity Share Capital',
      shareholder_name: details.shareholder_name || '',
      number_of_shares: details.number_of_shares || '',
      face_value: details.face_value || '',
      issue_date: details.issue_date || '',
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
        capital_type: form.capital_type,
        shareholder_name: form.shareholder_name,
        number_of_shares: form.number_of_shares,
        face_value: form.face_value,
        issue_date: form.issue_date,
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
        breadcrumb="Masters / Balance Sheet / Liabilities / Share Capital"
        title="Share Capital"
        subtitle="Manage share capital and shareholder contributions"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
          >
            + Add Share Capital
          </button>
        }
      />

      {showForm && (
        <div className="cd">
          <h3>{editingId ? 'Edit Share Capital' : 'Add Share Capital'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Capital Name *
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter capital name"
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
                Capital Type *
                <select
                  name="capital_type"
                  value={form.capital_type}
                  onChange={handleChange}
                  required
                >
                  <option>Equity Share Capital</option>
                  <option>Preference Share Capital</option>
                  <option>Owner's Capital</option>
                  <option>Partner's Capital</option>
                </select>
              </label>

              <label>
                Shareholder Name
                <input
                  name="shareholder_name"
                  value={form.shareholder_name}
                  onChange={handleChange}
                  placeholder="Enter shareholder name"
                />
              </label>

              <label>
                Number of Shares
                <input
                  type="number"
                  min="0"
                  name="number_of_shares"
                  value={form.number_of_shares}
                  onChange={handleChange}
                />
              </label>

              <label>
                Face Value per Share (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="face_value"
                  value={form.face_value}
                  onChange={handleChange}
                />
              </label>

              <label>
                Issue Date
                <input
                  type="date"
                  name="issue_date"
                  value={form.issue_date}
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
        placeholder="Search share capital..."
        search={search}
        onSearch={setSearch}
      />

      <ShareCapitalTable
        records={records}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  )
}
