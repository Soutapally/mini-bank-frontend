
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../../../api/client'

const DEPOSIT_TYPES = [
  'Fixed Deposit',
  'Double Deposit',
  'Triple Deposit',
  'Savings',
  'Recurring',
  'Current',
  'Pigmy',
  'Flexible',
]

const initialForm = {
  deposit_type: '',
  deposit_interest_rate: '',
  deposit_interest_account: '',
  interest_payable_account: '',
  free_closing_percentage: '',
  free_closing_account: '',
}

export default function DepositsConfiguration({
  onSave,
  onCancel,
  editingRecord,
}) {
  const [form, setForm] = useState(initialForm)

  const [interestRates, setInterestRates] = useState([])
  const [loadingRates, setLoadingRates] = useState(false)
const [depositInterestAccounts, setDepositInterestAccounts] = useState([])
const [loadingAccounts, setLoadingAccounts] = useState(false)
const [payableAccounts, setPayableAccounts] = useState([])
const [loadingPayableAccounts, setLoadingPayableAccounts] = useState(false)
const [freeClosingAccounts, setFreeClosingAccounts] = useState([])
const [loadingFreeClosingAccounts, setLoadingFreeClosingAccounts] = useState(false)

  // Load Interest Rates from Society Masters
  const loadInterestRates = useCallback(async () => {
    try {
      setLoadingRates(true)

      const response = await api('/society-masters/interest-rates')

      setInterestRates(
        (response.records || []).filter(
          (rate) => rate.status !== 'Inactive'
        )
      )
    } catch (error) {
      console.error('Failed to load interest rates:', error)
      setInterestRates([])
    } finally {
      setLoadingRates(false)
    }
  }, [])

  const loadDepositInterestAccounts = useCallback(async () => {
  try {
    setLoadingAccounts(true)

    const response = await api(
      '/expense-accounts?category=interest-on-deposits&status=Active'
    )

    setDepositInterestAccounts(response.records || [])
  } catch (error) {
    console.error('Failed to load deposit interest accounts:', error)
    setDepositInterestAccounts([])
  } finally {
    setLoadingAccounts(false)
  }
}, [])

// Load Interest Payable Accounts from Balance Sheet - Bills and Payables
const loadPayableAccounts = useCallback(async () => {
  try {
    setLoadingPayableAccounts(true)

    const response = await api(
      '/liabilities?category=bills-and-payables'
    )

    const records = Array.isArray(response)
      ? response
      : response.records || []

    console.log('Payable accounts:', records)

    // Temporarily load all returned records without filtering
    setPayableAccounts(records)

  } catch (error) {
    console.error('Failed to load payable accounts:', error)
    setPayableAccounts([])
  } finally {
    setLoadingPayableAccounts(false)
  }
}, [])

// Load Free Closing Accounts from Profit & Loss - Interest On Others
const loadFreeClosingAccounts = useCallback(async () => {
  try {
    setLoadingFreeClosingAccounts(true)

    const response = await api(
      '/income-accounts?category=interest-on-others&status=Active'
    )

    const records = Array.isArray(response)
      ? response
      : response.records || []

    console.log('Interest On Others accounts:', records)

    setFreeClosingAccounts(records)

  } catch (error) {
    console.error('Failed to load Interest On Others accounts:', error)
    setFreeClosingAccounts([])
  } finally {
    setLoadingFreeClosingAccounts(false)
  }
}, [])


 useEffect(() => {
  loadInterestRates()
  loadDepositInterestAccounts()
  loadPayableAccounts()
  loadFreeClosingAccounts()
}, [
  loadInterestRates,
  loadDepositInterestAccounts,
  loadPayableAccounts,
  loadFreeClosingAccounts,
])

  // Populate form when editing
  useEffect(() => {
    if (editingRecord) {
      setForm({
        ...initialForm,
        ...editingRecord.details,
      })
    } else {
      setForm(initialForm)
    }
  }, [editingRecord])

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Save / Update
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!onSave) return

    const success = await onSave(form)

    if (success) {
      setForm(initialForm)
    }
  }

  // Reset form
  const handleReset = () => {
    setForm(initialForm)
  }

  return (
    <div className="cd m">

      <h3>Deposits Configuration</h3>

      <form onSubmit={handleSubmit}>

        <div className="form-grid">

          {/* Deposit Type */}
          <div>
            <label>Deposit Type *</label>

            <select
              name="deposit_type"
              value={form.deposit_type}
              onChange={handleChange}
              required
            >
              <option value="">Select Deposit Type</option>

              {DEPOSIT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Deposit Interest Rate - Society Masters */}
          <div>
            <label>Deposit Interest Rate (%)</label>

            <select
              name="deposit_interest_rate"
              value={form.deposit_interest_rate}
              onChange={handleChange}
            >
              <option value="">
                {loadingRates
                  ? 'Loading Interest Rates...'
                  : 'Select Interest Rate'}
              </option>

              {interestRates.map((rate) => (
                <option
                  key={rate.id}
                  value={rate.interest_rate}
                >
                  {rate.interest_rate}%
                  {rate.description
                    ? ` - ${rate.description}`
                    : ''}
                </option>
              ))}
            </select>

            {!loadingRates && interestRates.length === 0 && (
              <small>
                No active interest rates found in Society Masters.
              </small>
            )}
          </div>

          {/* Deposit Interest Account */}
         <div>
  <label>Deposit Interest Account</label>

  <select
    name="deposit_interest_account"
    value={form.deposit_interest_account}
    onChange={handleChange}
  >
    <option value="">
      {loadingAccounts
        ? 'Loading Accounts...'
        : 'Select Interest Account'}
    </option>

    {depositInterestAccounts.map((account) => (
      <option key={account.id} value={account.master_name}>
        {account.master_name}
      </option>
    ))}
  </select>
</div>

          {/* Interest Payable Account */}
         {/* Interest Payable Account - Balance Sheet Bills and Payables */}
<div>
  <label>Interest Payable Account</label>

  <select
    name="interest_payable_account"
    value={form.interest_payable_account}
    onChange={handleChange}
  >
    <option value="">
      {loadingPayableAccounts
        ? 'Loading Payable Accounts...'
        : 'Select Payable Account'}
    </option>

    {payableAccounts.map((account) => (
      <option
        key={account.id}
        value={account.master_name}
      >
        {account.master_name}
      </option>
    ))}
  </select>
</div>

          {/* Free Closing Percentage */}
          <div>
            <label>Free Closing Percentage (%)</label>

            <input
              type="number"
              name="free_closing_percentage"
              min="0"
              max="100"
              step="0.01"
              value={form.free_closing_percentage}
              onChange={handleChange}
              placeholder="Enter percentage"
            />
          </div>

          {/* Free Closing Account */}
         {/* Free Closing Account - Interest On Others */}
<div>
  <label>Free Closing Account</label>

  <select
    name="free_closing_account"
    value={form.free_closing_account}
    onChange={handleChange}
  >
    <option value="">
      {loadingFreeClosingAccounts
        ? 'Loading Interest On Others...'
        : 'Select Free Closing Account'}
    </option>

    {freeClosingAccounts.map((account) => (
      <option
        key={account.id}
        value={account.master_name}
      >
        {account.master_name}
      </option>
    ))}
  </select>

  {!loadingFreeClosingAccounts &&
    freeClosingAccounts.length === 0 && (
      <small>
        No active Interest On Others accounts found.
      </small>
    )}
</div>


        </div>

        {/* Form Actions */}
        <div className="fl m">

          <button
            type="submit"
            className="btn p"
          >
            {editingRecord
              ? 'Update Configuration'
              : 'Save Configuration'}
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
            onClick={onCancel}
          >
            Cancel
          </button>

        </div>

      </form>
    </div>
  )
}
