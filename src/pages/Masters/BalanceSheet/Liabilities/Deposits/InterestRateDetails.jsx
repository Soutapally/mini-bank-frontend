
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../../../api/client'

const INITIAL_FORM = {
  interest_rate: '',
  year: '',
  month: '',
  from_days: '',
  to_days: '',
  wef_date: '',
}

const formatDate = (value) => {
  if (!value) return ''
  return String(value).slice(0, 10)
}

const normalizeRate = (value) => {
  if (value === '' || value == null) return ''
  return Number(value).toString()
}

export default function InterestRateDetails({
  onSave,
  onCancel,
  editingRecord,
}) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [interestRates, setInterestRates] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  // Populate form when editing an existing record
  useEffect(() => {
    if (editingRecord) {
      let details = editingRecord.details || {}

      if (typeof details === 'string') {
        try {
          details = JSON.parse(details)
        } catch {
          details = {}
        }
      }

      setForm({
        ...INITIAL_FORM,
        ...details,
        interest_rate: normalizeRate(details.interest_rate),
        year: String(details.year ?? ''),
        month: String(details.month ?? ''),
        from_days: String(details.from_days ?? ''),
  to_days: String(details.to_days ?? ''),
        wef_date: formatDate(details.wef_date),
      })
    } else {
      setForm({ ...INITIAL_FORM })
    }
  }, [editingRecord])

  // Load interest rates from master table
  const loadInterestRates = useCallback(async () => {
    try {
      setLoading(true)

      const response = await api('/society-masters/interest-rates')

      // Support different API response structures
      const records = Array.isArray(response)
        ? response
        : Array.isArray(response?.records)
          ? response.records
          : Array.isArray(response?.data?.records)
            ? response.data.records
            : Array.isArray(response?.data)
              ? response.data
              : []

      const activeRates = records
        .map((rate) => ({
          ...rate,
          interest_rate: normalizeRate(
  rate.interest_rate ?? rate.rate
          ),
        }))
        .filter(
          (rate) =>
            rate.interest_rate !== '' &&
            String(rate.status || '').toLowerCase() !== 'inactive'
        )

      setInterestRates(activeRates)

      console.log('Interest rates loaded:', activeRates)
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
      console.error('Please connect the save API.')
      return
    }

   if (
  Number(form.to_days) < Number(form.from_days)
) {
  alert('To Days must be greater than or equal to From Days')
  return
}

    try {
      setSaving(true)

      const success = await onSave({
        interest_rate: Number(form.interest_rate),
        year: Number(form.year || 0),
        month: Number(form.month || 0),
        from_days: Number(form.from_days),
  to_days: Number(form.to_days),
        wef_date: form.wef_date,
      })

      if (success) {
        setForm({ ...INITIAL_FORM })
      }
    } catch (error) {
      console.error('Failed to save interest rate details:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="cd m">
      <h3>Interest Rate Details</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">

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
    <option
      key={rate.id ?? rate.interest_rate}
      value={rate.interest_rate}
    >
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
  <label>From Days *</label>
  <input
    type="number"
    name="from_days"
    min="0"
    value={form.from_days}
    onChange={handleChange}
    placeholder="Enter from days"
    required
  />
</div>

<div>
  <label>To Days *</label>
  <input
    type="number"
    name="to_days"
    min="0"
    value={form.to_days}
    onChange={handleChange}
    placeholder="Enter to days"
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
                ? 'Update Interest Rate'
                : 'Save Details'}
          </button>

          <button
            type="button"
            className="btn"
            onClick={() => setForm({ ...INITIAL_FORM })}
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
