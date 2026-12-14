
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../../../api/client'

const INITIAL_FORM = {
  deposit_amount: '',
  interest_rate: '',
  year: '',
  month: '',
  days: '',
  maturity_amount: '',
  wef_date: '',
}

export default function FlexibleDepositDetails({ onSave,
  onCancel,
  editingRecord, }) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [interestRates, setInterestRates] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
  if (editingRecord) {
    setForm({
      ...INITIAL_FORM,
      ...editingRecord.details,
    })
  } else {
    setForm(INITIAL_FORM)
  }
}, [editingRecord])

  const loadInterestRates = useCallback(async () => {
    try {
      setLoading(true)

      const response = await api('/society-masters/interest-rates')

      setInterestRates(
        (response.records || []).filter(
          (rate) => rate.status !== 'Inactive'
        )
      )
    } catch (error) {
      console.error('Failed to load interest rates:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadInterestRates()
  }, [loadInterestRates])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!onSave) {
      console.error('Save handler is not connected.')
      return
    }

    try {
      setSaving(true)

      const success = await onSave({
        deposit_amount: Number(form.deposit_amount),
        interest_rate: Number(form.interest_rate),
        year: Number(form.year || 0),
        month: Number(form.month || 0),
        days: Number(form.days || 0),
        maturity_amount: Number(form.maturity_amount),
        wef_date: form.wef_date,
      })

      if (success) {
        setForm(INITIAL_FORM)
      }
    } catch (error) {
      console.error('Failed to save flexible deposit details:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="cd m">
      <h3>Flexible Deposit Details</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">

          <div>
            <label>Deposit Amount *</label>
            <input
              type="number"
              name="deposit_amount"
              min="0"
              step="0.01"
              value={form.deposit_amount}
              onChange={handleChange}
              placeholder="Enter deposit amount"
              required
            />
          </div>

          <div>
            <label>Interest Rate (%) *</label>
            <select
              name="interest_rate"
              value={form.interest_rate}
              onChange={handleChange}
              required
            >
              <option value="">
                {loading ? 'Loading rates...' : 'Select Interest Rate'}
              </option>

              {interestRates.map((rate) => (
                <option key={rate.id} value={rate.interest_rate}>
                  {rate.interest_rate}%
                  {rate.description ? ` - ${rate.description}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Year</label>
            <input
              type="number"
              name="year"
              min="0"
              value={form.year}
              onChange={handleChange}
              placeholder="Enter years"
            />
          </div>

          <div>
            <label>Month</label>
            <input
              type="number"
              name="month"
              min="0"
              max="11"
              value={form.month}
              onChange={handleChange}
              placeholder="Enter months"
            />
          </div>

          <div>
            <label>Days</label>
            <input
              type="number"
              name="days"
              min="0"
              max="30"
              value={form.days}
              onChange={handleChange}
              placeholder="Enter days"
            />
          </div>

          <div>
            <label>Maturity Amount *</label>
            <input
              type="number"
              name="maturity_amount"
              min="0"
              step="0.01"
              value={form.maturity_amount}
              onChange={handleChange}
              placeholder="Enter maturity amount"
              required
            />
          </div>

          <div>
            <label>WEF (With Effect From) *</label>
            <input
              type="date"
              name="wef_date"
              value={form.wef_date}
              onChange={handleChange}
              required
            />
          </div>

        </div>

        <div className="fl m">
  <button
    type="submit"
    className="btn p"
    disabled={saving}
  >
    {saving
      ? 'Saving...'
      : editingRecord
        ? 'Update Flexible Deposit'
        : 'Save Details'}
  </button>

  <button
    type="button"
    className="btn"
    onClick={() => setForm(INITIAL_FORM)}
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
