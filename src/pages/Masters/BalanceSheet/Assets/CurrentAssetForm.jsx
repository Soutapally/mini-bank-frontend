
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import CurrentAssetTable from './CurrentAssetTable'

const CATEGORY = 'current-asset'

const initialForm = {
  master_name: '',
  short_name: '',
  opening_balance: '',
  description: '',
  status: 'Active',
  details: {
    asset_type: '',
    reference_number: '',
    party_name: '',
    due_date: '',
    valuation_date: '',
  },
}

export default function CurrentAsset() {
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

      let details = item.details || {}

      if (typeof details === 'string') {
        try {
          details = JSON.parse(details)
        } catch {
          details = {}
        }
      }

      const searchText = [
        item.master_name,
        item.short_name,
        item.description,
        details.asset_type,
        details.reference_number,
        details.party_name,
      ].join(' ').toLowerCase()

      return searchText.includes(search.toLowerCase())
    })
  }, [assets, search])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleDetailChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        [name]: value,
      },
    }))
  }

  const handleEdit = (record) => {
    let details = record.details || {}

    if (typeof details === 'string') {
      try {
        details = JSON.parse(details)
      } catch {
        details = {}
      }
    }

    setEditingId(record.id)
    setForm({
      ...initialForm,
      ...record,
      opening_balance: record.opening_balance ?? '',
      details: {
        ...initialForm.details,
        ...details,
      },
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
      details: form.details,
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
      `Deactivate current asset "${record.master_name}"?`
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
        breadcrumb="Masters / Balance Sheet / Assets / Current Asset"
        title="Current Asset"
        subtitle="Manage short-term assets and receivables"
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
            + Add Current Asset
          </button>
        }
      />

      {showForm && (
        <div className="cd m">
          <h3>{editingId ? 'Edit Current Asset' : 'Add Current Asset'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div>
                <label>Asset Name *</label>
                <input
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  placeholder="Enter asset name"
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
                <label>Asset Type *</label>
                <select
                  name="asset_type"
                  value={form.details.asset_type}
                  onChange={handleDetailChange}
                  required
                >
                  <option value="">Select asset type</option>
                  <option value="Inventory">Inventory / Stock</option>
                  <option value="Accounts Receivable">Accounts Receivable</option>
                  <option value="Prepaid Expenses">Prepaid Expenses</option>
                  <option value="Accrued Income">Accrued Income</option>
                  <option value="Other">Other Current Asset</option>
                </select>
              </div>

              <div>
                <label>Reference Number</label>
                <input
                  name="reference_number"
                  value={form.details.reference_number}
                  onChange={handleDetailChange}
                  placeholder="Enter reference number"
                />
              </div>

              <div>
                <label>Party / Customer Name</label>
                <input
                  name="party_name"
                  value={form.details.party_name}
                  onChange={handleDetailChange}
                  placeholder="Enter party name"
                />
              </div>

              <div>
                <label>Due Date</label>
                <input
                  type="date"
                  name="due_date"
                  value={form.details.due_date}
                  onChange={handleDetailChange}
                />
              </div>

              <div>
                <label>Valuation Date</label>
                <input
                  type="date"
                  name="valuation_date"
                  value={form.details.valuation_date}
                  onChange={handleDetailChange}
                />
              </div>

              <div>
                <label>Opening Balance / Value</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="opening_balance"
                  value={form.opening_balance}
                  onChange={handleChange}
                  placeholder="Enter amount"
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
                  placeholder="Enter asset description"
                  rows="3"
                />
              </div>
            </div>

            <div className="fl m">
              <button type="submit" className="btn p">
                {editingId ? 'Update Current Asset' : 'Save Current Asset'}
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
          placeholder="Search current assets..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <p>Loading current assets...</p>
      ) : (
        <CurrentAssetTable
          records={records}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
