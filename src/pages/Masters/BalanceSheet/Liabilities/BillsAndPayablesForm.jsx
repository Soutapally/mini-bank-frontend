
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import BillsAndPayablesTable from './BillsAndPayablesTable'

const CATEGORY = 'bills-and-payables'

const INITIAL_FORM = {
  master_name: '',
  short_name: '',
  party_name: '',
  bill_type: 'Supplier Payable',
  bill_number: '',
  bill_date: '',
  due_date: '',
  reference_number: '',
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

export default function BillsAndPayablesForm() {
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
        details.party_name,
        details.bill_type,
        details.bill_number,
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
      party_name: details.party_name || '',
      bill_type: details.bill_type || 'Supplier Payable',
      bill_number: details.bill_number || '',
      bill_date: details.bill_date || '',
      due_date: details.due_date || '',
      reference_number: details.reference_number || '',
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
        party_name: form.party_name,
        bill_type: form.bill_type,
        bill_number: form.bill_number,
        bill_date: form.bill_date,
        due_date: form.due_date,
        reference_number: form.reference_number,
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
        breadcrumb="Masters / Balance Sheet / Liabilities / Bills & Payables"
        title="Bills & Payables"
        subtitle="Manage outstanding supplier bills and other payables"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
          >
            + Add Bill / Payable
          </button>
        }
      />

      {showForm && (
        <div className="cd">
          <h3>{editingId ? 'Edit Bill / Payable' : 'Add Bill / Payable'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Payable Name *
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter payable name"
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
                Supplier / Party Name *
                <input
                  name="party_name"
                  value={form.party_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter supplier or party name"
                />
              </label>

              <label>
                Bill Type *
                <select
                  name="bill_type"
                  value={form.bill_type}
                  onChange={handleChange}
                  required
                >
                  <option>Supplier Payable</option>
                  <option>Purchase Bill</option>
                  <option>Service Payable</option>
                  <option>Expense Payable</option>
                  <option>Other Payable</option>
                </select>
              </label>

              <label>
                Bill Number
                <input
                  name="bill_number"
                  value={form.bill_number}
                  onChange={handleChange}
                  placeholder="Enter bill number"
                />
              </label>

              <label>
                Bill Date
                <input
                  type="date"
                  name="bill_date"
                  value={form.bill_date}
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
                Reference Number
                <input
                  name="reference_number"
                  value={form.reference_number}
                  onChange={handleChange}
                  placeholder="Enter reference number"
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
                  placeholder="Enter payable description"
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
        placeholder="Search bills and payables..."
        search={search}
        onSearch={setSearch}
      />

      <BillsAndPayablesTable
        records={records}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  )
}
