
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import { api } from '../../../../api/client'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import InvestmentsTable from './InvestmentsTable'

const CATEGORY = 'investments'
const INCOME_CATEGORY = 'interest-on-investments'

const INVESTMENT_TYPES = [
  'Fixed Deposit',
  'Share Account',
]

const INITIAL_FORM = {
  bank_name: '',
  details: {
    investment_type: '',
    investment_interest_account_id: '',
    investment_interest_account: '',
  },
}

const parseDetails = (details) => {
  if (!details) return {}

  if (typeof details === 'object') return details

  try {
    return JSON.parse(details)
  } catch {
    return {}
  }
}

export default function Investments() {
  const {
    assets = [],
    loadAssets,
    addAsset,
    updateAsset,
    deleteAsset,
  } = useApp()

  const [form, setForm] = useState(INITIAL_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [interestAccounts, setInterestAccounts] = useState([])
  const [accountsLoading, setAccountsLoading] = useState(false)

  // Load Investments records
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      await loadAssets(CATEGORY)
    } catch (error) {
      console.error('Failed to load investments:', error)
    } finally {
      setLoading(false)
    }
  }, [loadAssets])

  // Load accounts from Interest On Investments
  const loadInterestAccounts = useCallback(async () => {
    try {
      setAccountsLoading(true)

      const response = await api('/income-accounts')

      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.records)
          ? response.records
          : Array.isArray(response?.data?.records)
            ? response.data.records
            : Array.isArray(response?.data)
              ? response.data
              : []

      const activeAccounts = records.filter((account) => {
        return (
          account.category === INCOME_CATEGORY &&
          String(account.status || '').toLowerCase() === 'active'
        )
      })

      setInterestAccounts(activeAccounts)

      console.log('Investment interest accounts:', activeAccounts)
    } catch (error) {
      console.error('Failed to load interest accounts:', error)
    } finally {
      setAccountsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    loadInterestAccounts()
  }, [loadData, loadInterestAccounts])

  // Filter records
  const records = useMemo(() => {
    return assets.filter((item) => {
      if (item.category !== CATEGORY) return false

      const details = parseDetails(item.details)

      const searchText = [
        item.bank_name,
        details.bank_name,
        details.investment_type,
        details.investment_interest_account,
        item.master_name,
      ].join(' ').toLowerCase()

      return searchText.includes(search.toLowerCase())
    })
  }, [assets, search])

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target

    if (name === 'bank_name') {
      setForm((prev) => ({
        ...prev,
        bank_name: value,
      }))
      return
    }

    setForm((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        [name]: value,
      },
    }))
  }

  // Handle interest account selection
  const handleAccountChange = (e) => {
    const selectedId = e.target.value

    const selectedAccount = interestAccounts.find(
      (account) => String(account.id) === selectedId
    )

    setForm((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        investment_interest_account_id: selectedId,
        investment_interest_account: selectedAccount
          ? selectedAccount.account_name || selectedAccount.master_name
          : '',
      },
    }))
  }

  // Edit investment
  const handleEdit = (record) => {
    const details = parseDetails(record.details)

    let accountId = String(
      details.investment_interest_account_id ?? ''
    )

    // Support previously saved records containing account name only
    if (!accountId && details.investment_interest_account) {
      const matchedAccount = interestAccounts.find(
        (account) =>
          (account.account_name || account.master_name) ===
          details.investment_interest_account
      )

      accountId = matchedAccount
        ? String(matchedAccount.id)
        : ''
    }

    setEditingId(record.id)

    setForm({
      bank_name: record.bank_name || details.bank_name || '',
      details: {
        investment_type: details.investment_type || '',
        investment_interest_account_id: accountId,
        investment_interest_account:
          details.investment_interest_account || '',
      },
    })

    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Reset form
  const handleReset = () => {
    setForm({
      ...INITIAL_FORM,
      details: { ...INITIAL_FORM.details },
    })
  }

  // Cancel form
  const handleCancel = () => {
    setForm({
      ...INITIAL_FORM,
      details: { ...INITIAL_FORM.details },
    })
    setEditingId(null)
    setShowForm(false)
  }

  // Save / Update
  const handleSubmit = async (e) => {
    e.preventDefault()

    const {
      investment_type,
      investment_interest_account_id,
      investment_interest_account,
    } = form.details

    const bank_name = form.bank_name.trim()

    if (!bank_name) {
      alert('Please enter Bank Name')
      return
    }

    if (!investment_type) {
      alert('Please select Investment Type')
      return
    }

    if (!investment_interest_account_id) {
      alert('Please select Investment Interest Account')
      return
    }

    // Backend requires master_name
    const payload = {
      category: CATEGORY,

      master_name: `${investment_type} - ${investment_interest_account}`,

      bank_name,

      short_name: null,
      description: null,
      opening_balance: 0,
      status: 'Active',

      details: {
        investment_type,
        investment_interest_account_id,
        investment_interest_account,
      },
    }

    try {
      setSaving(true)

      const success = editingId
        ? await updateAsset(editingId, payload)
        : await addAsset(payload)

      if (success) {
        handleCancel()
        await loadData()
      }
    } catch (error) {
      console.error('Failed to save investment:', error)
      alert(error.message || 'Failed to save investment')
    } finally {
      setSaving(false)
    }
  }

  // Delete investment
  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      'Are you sure you want to deactivate this investment?'
    )

    if (!confirmed) return

    try {
      await deleteAsset(record.id, CATEGORY)
      await loadData()
    } catch (error) {
      console.error('Failed to delete investment:', error)
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Balance Sheet / Assets / Investments"
        title="Investments"
        subtitle="Manage investment configurations"
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => {
              handleCancel()
              setShowForm(true)
            }}
          >
            + Add Investment
          </button>
        }
      />

      {/* Investment Configuration Form */}
      {showForm && (
        <div className="cd m">
          <h3>
            {editingId
              ? 'Update Investment Configuration'
              : 'Add Investment Configuration'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">

              {/* Bank Name */}
              <div>
                <label>Bank Name *</label>

                <input
                  type="text"
                  name="bank_name"
                  value={form.bank_name}
                  onChange={handleChange}
                  placeholder="Enter Bank Name"
                  required
                />
              </div>

              {/* Static Investment Type */}
              <div>
                <label>Investment Type *</label>

                <select
                  name="investment_type"
                  value={form.details.investment_type}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select Investment Type
                  </option>

                  {INVESTMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Investment Interest Account */}
              <div>
                <label>Investment Interest Account *</label>

                <select
                  name="investment_interest_account_id"
                  value={form.details.investment_interest_account_id}
                  onChange={handleAccountChange}
                  required
                  disabled={accountsLoading}
                >
                  <option value="">
                    {accountsLoading
                      ? 'Loading interest accounts...'
                      : 'Select Investment Interest Account'}
                  </option>

                  {interestAccounts.map((account) => (
                    <option
                      key={account.id}
                      value={String(account.id)}
                    >
                      {account.account_name || account.master_name}
                      {account.account_code
                        ? ` (${account.account_code})`
                        : ''}
                    </option>
                  ))}
                </select>

                {!accountsLoading && interestAccounts.length === 0 && (
                  <small>
                    No active Interest On Investments accounts found.
                  </small>
                )}
              </div>

            </div>

            <div className="fl m">
              <button
                type="submit"
                className="btn p"
                disabled={saving || accountsLoading}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Investment'
                    : 'Save Investment'}
              </button>

              <button
                type="button"
                className="btn"
                onClick={handleReset}
              >
                Reset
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

      {/* Search */}
      <div className="cd m">
        <FilterBar
          placeholder="Search investments..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {/* Investments Table */}
      {loading ? (
        <p>Loading investments...</p>
      ) : (
        <InvestmentsTable
          records={records}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
