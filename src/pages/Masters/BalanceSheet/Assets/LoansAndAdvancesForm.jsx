
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'
import FilterBar from '../../../../components/common/FilterBar'
import LoansAndAdvancesTable from './LoansAndAdvancesTable'
import { api } from '../../../../api/client'

const CATEGORY = 'loans-and-advances'

const initialForm = {
  master_name: '',
  details: {
    loan_type: '',
    emi_type: '',
    loan_interest_rate: '',
    loan_interest_account: '',
    penal_interest_type: '',
    penal_interest_rate: '',
    penal_interest_account: '',
    deposit_loan_limit: '',
    cc_loan_minimum_transaction_days: '',
    guarantor_limit: '',
  },
}

// Static Loan Types
const LOAN_TYPES = [
  'Ontime Loan',
  'EMI Loan',
  'Principle EMI Loan',
  'Cash Credit Loan',
  'Loan On Deposits',
  'Vahicle Loan',
]

// Static EMI Types
const EMI_TYPES = [
  'Daily',
  'Weekly',
  'Monthly',
  'Quarterly',
  'Half Yearly',
  'Yearly',
]

// Static Penal Interest Types
const PENAL_INTEREST_TYPES = [
  'Penal After Due Date',
  'Penal On Balance Amount',
  'Penal On Pending EMI',
  'Penal On EMI Due Date',
  'Penal On EMI Loan Balance',
]

export default function LoansAndAdvances() {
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

  const [interestAccounts, setInterestAccounts] = useState([])
  const [accountsLoading, setAccountsLoading] = useState(false)

  const [interestRates, setInterestRates] = useState([])
  const [ratesLoading, setRatesLoading] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)

    try {
      await loadAssets(CATEGORY)
    } finally {
      setLoading(false)
    }
  }, [loadAssets])

  const loadInterestAccounts = useCallback(async () => {
    try {
      setAccountsLoading(true)

      const response = await api('/income-accounts?status=Active')

      const accounts = Array.isArray(response)
        ? response
        : response.records || []

      setInterestAccounts(
        accounts.filter((account) => account.status === 'Active')
      )
    } catch (error) {
      console.error('Failed to load interest accounts:', error)
    } finally {
      setAccountsLoading(false)
    }
  }, [])

  const loadInterestRates = useCallback(async () => {
    try {
      setRatesLoading(true)

      const response = await api('/society-masters/interest-rates')

      const rates = response.records || []

      setInterestRates(
        rates.filter((rate) => rate.status !== 'Inactive')
      )
    } catch (error) {
      console.error('Failed to load interest rates:', error)
    } finally {
      setRatesLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    loadInterestAccounts()
    loadInterestRates()
  }, [
    loadData,
    loadInterestAccounts,
    loadInterestRates,
  ])

  const records = useMemo(() => {
    return assets.filter((item) => {
      if (item.category !== CATEGORY) return false

      const details = typeof item.details === 'string'
        ? (() => {
            try {
              return JSON.parse(item.details)
            } catch {
              return {}
            }
          })()
        : item.details || {}

      const searchText = [
        item.master_name,
        details.loan_type,
        details.loan_interest_account,
        details.penal_interest_type,
        details.penal_interest_account,
      ].join(' ').toLowerCase()

      return searchText.includes(search.toLowerCase())
    })
  }, [assets, search])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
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
  console.log('Editing record:', record)

  let details = record.details || {}

  // Parse JSON string from database
  if (typeof details === 'string') {
    try {
      details = JSON.parse(details)
    } catch (error) {
      console.error('Failed to parse loan details:', error)
      details = {}
    }
  }

  console.log('Parsed loan details:', details)

  setEditingId(record.id)

  setForm({
    master_name: record.master_name || '',
    details: {
      ...initialForm.details,
      ...details,
    },
  })

  setShowForm(true)

  // Scroll to the form after opening edit
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}


  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.master_name.trim()) return

    const payload = {
      category: CATEGORY,
      master_name: form.master_name.trim(),
      short_name: null,
      opening_balance: 0,
      description: null,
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
      `Deactivate loan "${record.master_name}"?`
    )

    if (confirmed) {
      await deleteAsset(record.id, CATEGORY)
      await loadData()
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
        breadcrumb="Masters / Balance Sheet / Assets / Loans & Advances"
        title="Loans & Advances"
        subtitle="Manage loan configurations"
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
            + Add Loan
          </button>
        }
      />

      {showForm && (
        <div className="cd m">
          <h3>
            {editingId
              ? 'Edit Loan Configuration'
              : 'Add Loan Configuration'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">

              <div>
                <label>Loan Name *</label>
                <input
                  type="text"
                  name="master_name"
                  value={form.master_name}
                  onChange={handleChange}
                  placeholder="Enter loan name"
                  required
                />
              </div>

              {/* Static Loan Type Dropdown */}
              <div>
                <label>Loan Type</label>

                <select
                  name="loan_type"
                  value={form.details.loan_type}
                  onChange={handleDetailChange}
                >
                  <option value="">Select Loan Type</option>

                  {LOAN_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* EMI Type Dropdown */}
              <div>
                <label>EMI Type</label>

                <select
                  name="emi_type"
                  value={form.details.emi_type}
                  onChange={handleDetailChange}
                >
                  <option value="">Select EMI Type</option>

                  {EMI_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Loan Interest Rate */}
              <div>
                <label>Loan Interest Rate (%)</label>

                <select
                  name="loan_interest_rate"
                  value={form.details.loan_interest_rate}
                  onChange={handleDetailChange}
                >
                  <option value="">
                    {ratesLoading
                      ? 'Loading interest rates...'
                      : 'Select Interest Rate'}
                  </option>

                  {interestRates.map((rate) => (
                    <option key={rate.id} value={rate.interest_rate}>
                      {rate.interest_rate}%
                      {rate.description
                        ? ` - ${rate.description}`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Loan Interest Account */}
              <div>
                <label>Loan Interest Account</label>

                <select
                  name="loan_interest_account"
                  value={form.details.loan_interest_account}
                  onChange={handleDetailChange}
                >
                  <option value="">
                    {accountsLoading
                      ? 'Loading accounts...'
                      : 'Select Interest Account'}
                  </option>

                  {interestAccounts.map((account) => (
                    <option
                      key={account.id}
                      value={account.account_name}
                    >
                      {account.account_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Static Penal Interest Type Dropdown */}
              <div>
                <label>Penal Interest Type</label>

                <select
                  name="penal_interest_type"
                  value={form.details.penal_interest_type}
                  onChange={handleDetailChange}
                >
                  <option value="">
                    Select Penal Interest Type
                  </option>

                  {PENAL_INTEREST_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Penal Interest Rate */}
              <div>
                <label>Penal Interest Rate (%)</label>

                <select
                  name="penal_interest_rate"
                  value={form.details.penal_interest_rate}
                  onChange={handleDetailChange}
                >
                  <option value="">
                    {ratesLoading
                      ? 'Loading interest rates...'
                      : 'Select Penal Interest Rate'}
                  </option>

                  {interestRates.map((rate) => (
                    <option key={rate.id} value={rate.interest_rate}>
                      {rate.interest_rate}%
                      {rate.description
                        ? ` - ${rate.description}`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Penal Interest Account */}
              <div>
                <label>Penal Interest Account</label>

                <select
                  name="penal_interest_account"
                  value={form.details.penal_interest_account}
                  onChange={handleDetailChange}
                >
                  <option value="">
                    {accountsLoading
                      ? 'Loading accounts...'
                      : 'Select Penal Interest Account'}
                  </option>

                  {interestAccounts.map((account) => (
                    <option
                      key={account.id}
                      value={account.account_name}
                    >
                      {account.account_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Deposit Loan Limit</label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="deposit_loan_limit"
                  value={form.details.deposit_loan_limit}
                  onChange={handleDetailChange}
                  placeholder="Enter deposit loan limit"
                />
              </div>

              <div>
                <label>CC Loan Minimum Transaction Days</label>

                <input
                  type="number"
                  min="0"
                  name="cc_loan_minimum_transaction_days"
                  value={form.details.cc_loan_minimum_transaction_days}
                  onChange={handleDetailChange}
                  placeholder="Enter minimum transaction days"
                />
              </div>

              <div>
                <label>Guarantor Limit</label>

                <input
                  type="number"
                  min="0"
                  name="guarantor_limit"
                  value={form.details.guarantor_limit}
                  onChange={handleDetailChange}
                  placeholder="Enter guarantor limit"
                />
              </div>

            </div>

            <div className="fl m">
              <button type="submit" className="btn p">
                {editingId ? 'Update Loan' : 'Save Loan'}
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
          placeholder="Search loans and advances..."
          search={search}
          onSearch={setSearch}
        />
      </div>

      {loading ? (
        <p>Loading loans and advances...</p>
      ) : (
        <LoansAndAdvancesTable
          records={records}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </>
  )
}
