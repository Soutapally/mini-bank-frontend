
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import CashAccountTable from './CashAccountTable'

const CATEGORY = 'cash-account'

const initialForm = {
  master_name: '',
  short_name: '',
  opening_balance: '',
  description: '',
  status: 'Active',
  details: {},
}

export default function CashAccount() {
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
      const matchesCategory = item.category === CATEGORY

      const searchText = [
        item.master_name,
        item.short_name,
        item.description,
      ].join(' ').toLowerCase()

      return matchesCategory && searchText.includes(search.toLowerCase())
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

    if (!form.master_name.trim()) {
      return
    }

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
      `Deactivate cash account "${record.master_name}"?`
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
        breadcrumb="Masters / Balance Sheet / Assets / Cash Account"
        title="Cash Account"
        subtitle="Manage cash accounts"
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
            + Add Cash Account
          </button>
        }
      />

      {showForm && (
        <div className="cd m">
          <h3>{editingId ? 'Edit Cash Account' : 'Add Cash Account'}</h3>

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
                {editingId ? 'Update Account' : 'Save Account'}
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
          placeholder="Search cash accounts..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <p>Loading cash accounts...</p>
      ) : (
        <CashAccountTable
          records={records}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
