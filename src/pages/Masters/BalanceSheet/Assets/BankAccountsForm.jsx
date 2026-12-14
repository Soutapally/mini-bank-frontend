
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import BankAccountsTable from './BankAccountsTable'

const CATEGORY = 'bank-accounts'

const initialForm = {
  master_name: '',
  short_name: '',
  bank_name: '',
  account_number: '',
  branch_name: '',
  ifsc_code: '',
  opening_balance: '',
  address_line1: '',
  address_line2: '',
  state: '',
  district: '',
  pincode: '',
  description: '',
  status: 'Active',
  details: {},
}

export default function BankAccounts() {
  const {
    assets = [],
    loadAssets,
    addAsset,
    updateAsset,
    deleteAsset,
  } = useApp()

  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      await loadAssets(CATEGORY)
    } finally {
      setLoading(false)
    }
  }, [loadAssets])

  useEffect(() => {
    loadData()
  }, [loadData])

  const records = useMemo(() => {
    return assets.filter((item) => {
      if (item.category !== CATEGORY) return false

      const searchText = [
        item.master_name,
        item.short_name,
        item.bank_name,
        item.account_number,
        item.branch_name,
        item.ifsc_code,
      ].join(' ').toLowerCase()

      return searchText.includes(search.toLowerCase())
    })
  }, [assets, search])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    setForm({
      ...initialForm,
      ...record,
      opening_balance: record.opening_balance ?? '',
      details: record.details || {},
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.master_name.trim()) return

    const payload = {
      ...form,
      category: CATEGORY,
      master_name: form.master_name.trim(),
      opening_balance: Number(form.opening_balance || 0),
    }

    const success = editingId
      ? await updateAsset(editingId, payload)
      : await addAsset(payload)

    if (success) {
      setShowForm(false)
      setEditingId(null)
      setForm(initialForm)
      await loadData()
    }
  }

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Deactivate bank account "${record.master_name}"?`
    )

    if (confirmed) {
      await deleteAsset(record.id, CATEGORY)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
  }

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Balance Sheet / Assets / Bank Accounts"
        title="Bank Accounts"
        subtitle="Manage bank accounts and their details"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              setEditingId(null)
              setForm(initialForm)
              setShowForm(true)
            }}
          >
            + Add Bank Account
          </button>
        }
      />

      {showForm && (
        <div className="cd m">
          <h3>{editingId ? 'Edit Bank Account' : 'Add Bank Account'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label>Account Name *</label>
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  placeholder="Enter account name"
                  required
                />
              </div>

              <div>
                <label>Short Name</label>
                <input
                  name="short_name"
                  value={form.short_name || ''}
                  onChange={handleChange}
                  placeholder="Enter short name"
                />
              </div>

              <div>
                <label>Bank Name *</label>
                <input
                  name="bank_name"
                  value={form.bank_name}
                  onChange={handleChange}
                  placeholder="Enter bank name"
                  required
                />
              </div>

              <div>
                <label>Account Number *</label>
                <input
                  name="account_number"
                  value={form.account_number}
                  onChange={handleChange}
                  placeholder="Enter account number"
                  required
                />
              </div>

              <div>
                <label>Branch Name</label>
                <input
                  name="branch_name"
                  value={form.branch_name}
                  onChange={handleChange}
                  placeholder="Enter bank branch"
                />
              </div>

              <div>
                <label>IFSC Code</label>
                <input
                  name="ifsc_code"
                  value={form.ifsc_code}
                  onChange={handleChange}
                  placeholder="Enter IFSC code"
                  maxLength="11"
                />
              </div>

              <div>
                <label>Opening Balance</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="opening_balance"
                  value={form.opening_balance}
                  onChange={handleChange}
                  placeholder="Enter opening balance"
                />
              </div>

              <div>
                <label>Address Line 1</label>
                <input
                  name="address_line1"
                  value={form.address_line1}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
              </div>

              <div>
                <label>Address Line 2</label>
                <input
                  name="address_line2"
                  value={form.address_line2}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
              </div>

              <div>
                <label>State</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                />
              </div>

              <div>
                <label>District</label>
                <input
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="Enter district"
                />
              </div>

              <div>
                <label>Pincode</label>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="Enter pincode"
                  maxLength="6"
                />
              </div>

              <div>
                <label>Status</label>
                <select
                  name="status"
                  value={form.status || 'Active'}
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
                  value={form.description || ''}
                  onChange={handleChange}
                  placeholder="Enter description"
                  rows="3"
                />
              </div>
            </div>

            <div className="fl m">
              <button type="submit" className="btn p">
                {editingId ? 'Update Bank Account' : 'Save Bank Account'}
              </button>

              <button
                type="button"
                className="btn"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="cd m">
        <FilterBar
          placeholder="Search bank accounts..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <p>Loading bank accounts...</p>
      ) : (
        <BankAccountsTable
          records={records}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
