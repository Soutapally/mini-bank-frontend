
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import BorrowingsTable from './BorrowingsTable'

const CATEGORY = 'borrowings'

const INITIAL_FORM = {
  master_name: '',
  short_name: '',
  lender_name: '',
  loan_type: 'Term Loan',
  loan_account_number: '',
  loan_date: '',
  maturity_date: '',
  interest_rate: '',
  principal_amount: '',
  opening_balance: '',
  outstanding_balance: '',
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

export default function BorrowingsForm() {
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
        details.lender_name,
        details.loan_type,
        details.loan_account_number,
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
      lender_name: details.lender_name || '',
      loan_type: details.loan_type || 'Term Loan',
      loan_account_number: details.loan_account_number || '',
      loan_date: details.loan_date || '',
      maturity_date: details.maturity_date || '',
      interest_rate: details.interest_rate || '',
      principal_amount: details.principal_amount || '',
      opening_balance: record.opening_balance ?? '',
      outstanding_balance: details.outstanding_balance || '',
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
        lender_name: form.lender_name,
        loan_type: form.loan_type,
        loan_account_number: form.loan_account_number,
        loan_date: form.loan_date,
        maturity_date: form.maturity_date,
        interest_rate: form.interest_rate,
        principal_amount: form.principal_amount,
        outstanding_balance: form.outstanding_balance,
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
        breadcrumb="Masters / Balance Sheet / Liabilities / Borrowings"
        title="Borrowings"
        subtitle="Manage loans and borrowings taken by the organization"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
          >
            + Add Borrowing
          </button>
        }
      />

      {showForm && (
        <div className="cd">
          <h3>{editingId ? 'Edit Borrowing' : 'Add Borrowing'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Borrowing Name *
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter borrowing name"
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
                Lender Name *
                <input
                  name="lender_name"
                  value={form.lender_name}
                  onChange={handleChange}
                  required
                  placeholder="Bank or financial institution"
                />
              </label>

              <label>
                Loan Type *
                <select
                  name="loan_type"
                  value={form.loan_type}
                  onChange={handleChange}
                  required
                >
                  <option>Term Loan</option>
                  <option>Working Capital Loan</option>
                  <option>Cash Credit</option>
                  <option>Overdraft</option>
                  <option>Vehicle Loan</option>
                  <option>Other Loan</option>
                </select>
              </label>

              <label>
                Loan Account Number
                <input
                  name="loan_account_number"
                  value={form.loan_account_number}
                  onChange={handleChange}
                  placeholder="Enter loan account number"
                />
              </label>

              <label>
                Loan Date
                <input
                  type="date"
                  name="loan_date"
                  value={form.loan_date}
                  onChange={handleChange}
                />
              </label>

              <label>
                Maturity Date
                <input
                  type="date"
                  name="maturity_date"
                  value={form.maturity_date}
                  onChange={handleChange}
                />
              </label>

              <label>
                Interest Rate (%)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="interest_rate"
                  value={form.interest_rate}
                  onChange={handleChange}
                />
              </label>

              <label>
                Principal Amount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="principal_amount"
                  value={form.principal_amount}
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
                Outstanding Balance (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="outstanding_balance"
                  value={form.outstanding_balance}
                  onChange={handleChange}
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
                  placeholder="Enter borrowing description"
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
        placeholder="Search borrowings..."
        search={search}
        onSearch={setSearch}
      />

      <BorrowingsTable
        records={records}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </>
  )
}
