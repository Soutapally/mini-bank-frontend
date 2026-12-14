
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import { useApp } from '../context/appContext'

const emptyForm = {
  name: '',
  shortName: '',
  startDate: '',
  endDate: '',
  status: 'Active',
  isOpen: true,
}

export default function FinancialYearForm() {
  const navigate = useNavigate()
  const { id } = useParams()

  const {
    financialYears = [],
    addFinancialYear,
    updateFinancialYear,
  } = useApp()

  const existingYear = id
    ? financialYears.find((year) => String(year.id) === id)
    : null

  const [form, setForm] = useState(() => {
    if (!existingYear) return emptyForm

    return {
      name: existingYear.name || '',
      shortName: existingYear.shortName || '',
      startDate: existingYear.startDate || '',
      endDate: existingYear.endDate || '',
      status: existingYear.status || 'Active',
      isOpen: Boolean(existingYear.isOpen),
    }
  })

  const [saving, setSaving] = useState(false)

  const setField = (key) => (e) => {
    const value = e.target.type === 'checkbox'
      ? e.target.checked
      : e.target.value

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const submit = async (e) => {
    e.preventDefault()

    if (form.endDate <= form.startDate) {
      alert('End date must be after start date')
      return
    }

    if (saving) return
    setSaving(true)

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        shortName: form.shortName.trim(),
      }

      const success = id
        ? await updateFinancialYear(id, payload)
        : await addFinancialYear(payload)

      if (success) {
        navigate('/financial-years')
      }
    } finally {
      setSaving(false)
    }
  }

  if (id && !existingYear) {
    return (
      <>
        <PageHeader
          title="Financial Year Not Found"
          breadcrumb="Organization / Financial Years"
        />
        <p>Financial year not found.</p>
        <button
          className="btn s"
          onClick={() => navigate('/financial-years')}
        >
          Back to Financial Years
        </button>
      </>
    )
  }

  return (
    <>
      <PageHeader
        breadcrumb="Organization / Financial Years"
        title={id ? 'Edit Financial Year' : 'Add Financial Year'}
        subtitle="Manage financial year details"
        actions={
          <button
            className="btn s"
            onClick={() => navigate('/financial-years')}
          >
            ← Back to Financial Years
          </button>
        }
      />

      <div style={{
        background: '#fff',
        padding: '32px 36px',
        borderRadius: 10,
        border: '1px solid #e3eaf6',
        minHeight: 450,
      }}>
        <form onSubmit={submit}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 22,
            maxWidth: 950,
          }}>

            <div className="f">
              <label>Financial Year Name *</label>
              <input
                value={form.name}
                onChange={setField('name')}
                placeholder="e.g. 2026-2027"
                required
              />
            </div>

            <div className="f">
              <label>Short Name (Optional)</label>
              <input
                value={form.shortName}
                onChange={setField('shortName')}
                placeholder="Optional"
              />
            </div>

            <div className="f">
              <label>Start Date *</label>
              <input
                type="date"
                value={form.startDate}
                onChange={setField('startDate')}
                required
              />
            </div>

            <div className="f">
              <label>End Date *</label>
              <input
                type="date"
                min={form.startDate || undefined}
                value={form.endDate}
                onChange={setField('endDate')}
                required
              />
            </div>

            <div className="f">
              <label>Status *</label>
              <select
                value={form.status}
                onChange={setField('status')}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="f">
              <label>Financial Year Open</label>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 12,
              }}>
                <input
                  type="checkbox"
                  checked={form.isOpen}
                  onChange={setField('isOpen')}
                />
                Open
              </label>
            </div>

          </div>

          <div style={{
            display: 'flex',
            gap: 12,
            marginTop: 30,
            paddingTop: 20,
            borderTop: '1px solid #e3eaf6',
            maxWidth: 950,
          }}>
            <button
              type="submit"
              className="btn p"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : id
                  ? 'Update Financial Year'
                  : 'Create Financial Year'}
            </button>

            <button
              type="button"
              className="btn s"
              onClick={() => navigate('/financial-years')}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
