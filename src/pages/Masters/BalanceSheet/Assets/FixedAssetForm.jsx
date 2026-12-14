
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import FixedAssetTable from './FixedAssetTable'

const CATEGORY = 'fixed-asset'

const initialForm = {
  master_name: '',
  short_name: '',
  opening_balance: '',
  description: '',
  status: 'Active',
  details: {
    asset_code: '',
    purchase_date: '',
    purchase_cost: '',
    depreciation_method: '',
    useful_life: '',
    accumulated_depreciation: '',
  },
}

export default function FixedAsset() {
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
        details.asset_code,
        details.depreciation_method,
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
      opening_balance: Number(
        form.opening_balance || form.details.purchase_cost || 0
      ),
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
      `Deactivate fixed asset "${record.master_name}"?`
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
        breadcrumb="Masters / Balance Sheet / Assets / Fixed Asset"
        title="Fixed Asset"
        subtitle="Manage land, buildings, equipment and other fixed assets"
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
            + Add Fixed Asset
          </button>
        }
      />

      {showForm && (
        <div className="cd m">
          <h3>{editingId ? 'Edit Fixed Asset' : 'Add Fixed Asset'}</h3>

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
                <label>Asset Code</label>
                <input
                  name="asset_code"
                  value={form.details.asset_code}
                  onChange={handleDetailChange}
                  placeholder="Enter asset code"
                />
              </div>

              <div>
                <label>Purchase Date</label>
                <input
                  type="date"
                  name="purchase_date"
                  value={form.details.purchase_date}
                  onChange={handleDetailChange}
                />
              </div>

              <div>
                <label>Purchase Cost</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="purchase_cost"
                  value={form.details.purchase_cost}
                  onChange={handleDetailChange}
                  placeholder="Enter purchase cost"
                />
              </div>

              <div>
                <label>Depreciation Method</label>
                <select
                  name="depreciation_method"
                  value={form.details.depreciation_method}
                  onChange={handleDetailChange}
                >
                  <option value="">Select method</option>
                  <option value="Straight Line">Straight Line</option>
                  <option value="Written Down Value">Written Down Value</option>
                  <option value="No Depreciation">No Depreciation</option>
                </select>
              </div>

              <div>
                <label>Useful Life (Years)</label>
                <input
                  type="number"
                  min="0"
                  name="useful_life"
                  value={form.details.useful_life}
                  onChange={handleDetailChange}
                  placeholder="Enter useful life"
                />
              </div>

              <div>
                <label>Accumulated Depreciation</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="accumulated_depreciation"
                  value={form.details.accumulated_depreciation}
                  onChange={handleDetailChange}
                  placeholder="Enter accumulated depreciation"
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
                  placeholder="Enter asset description"
                  rows="3"
                />
              </div>
            </div>

            <div className="fl m">
              <button type="submit" className="btn p">
                {editingId ? 'Update Fixed Asset' : 'Save Fixed Asset'}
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
          placeholder="Search fixed assets..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <p>Loading fixed assets...</p>
      ) : (
        <FixedAssetTable
          records={records}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
