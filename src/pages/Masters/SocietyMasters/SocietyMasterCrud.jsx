
import { useCallback, useEffect, useState, useRef } from 'react'
import {
  Pencil,
  Trash2,
  Upload,
  Download,
  FileSpreadsheet,
} from 'lucide-react'
import DataTable from '../../../components/common/DataTable'
import { api } from '../../../api/client'
import './SocietyMasterCrud.css'

export default function SocietyMasterCrud({
  title,
  endpoint,
  fields = [],
   enableImport = false,
}) {
  const initialForm = Object.fromEntries(
    fields.map((field) => [field.name, field.defaultValue ?? ''])
  )

  const [form, setForm] = useState(initialForm)
  const [records, setRecords] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
const [importing, setImporting] = useState(false)
const [importMessage, setImportMessage] = useState('')
const [importError, setImportError] = useState('')

const fileInputRef = useRef(null)

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setError('')
  }

  const loadRecords = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api(endpoint)
      setRecords(response.records || [])
    } catch (err) {
      setError(err.message || `Failed to load ${title}`)
    } finally {
      setLoading(false)
    }
  }, [endpoint, title])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = { ...form }

    try {
      if (editingId) {
        await api(`${endpoint}/${editingId}`, {
          method: 'PUT',
          body: payload,
        })
      } else {
        await api(endpoint, {
          method: 'POST',
          body: payload,
        })
      }

      resetForm()
      await loadRecords()
    } catch (err) {
      setError(err.message || `Failed to save ${title}`)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (record) => {
    const updatedForm = {}

    fields.forEach((field) => {
      updatedForm[field.name] = record[field.name] ?? ''
    })

    setForm(updatedForm)
    setEditingId(record.id)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${title}?`)) {
      return
    }

    try {
      await api(`${endpoint}/${id}`, {
        method: 'DELETE',
      })

      if (editingId === id) resetForm()
      await loadRecords()
    } catch (err) {
      setError(err.message || `Failed to delete ${title}`)
    }
  }

const handleDownloadSample = () => {
  const csvContent = [
    'interest_rate,description',
    '12.50,Personal loan annual interest rate',
    '10.50,Gold loan interest rate',
    '8.75,Home loan interest rate',
  ].join('\n')

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'interest_rates_template.csv'
  link.click()

  URL.revokeObjectURL(url)
}

const handleImport = async (e) => {
  const file = e.target.files?.[0]

  if (!file) return

  setImportError('')
  setImportMessage('')

  if (!file.name.toLowerCase().endsWith('.csv')) {
    setImportError('Please upload a CSV file.')
    e.target.value = ''
    return
  }

  setImporting(true)

  try {
    const text = await file.text()
    const lines = text.trim().split(/\r?\n/)

    if (lines.length < 2) {
      throw new Error('No records found in CSV file.')
    }

    const headers = lines[0]
      .replace(/^\uFEFF/, '')
      .split(',')
      .map(h => h.trim().toLowerCase())

    const rateIndex = headers.indexOf('interest_rate')
    const descriptionIndex = headers.indexOf('description')

    if (rateIndex === -1) {
      throw new Error(
        'CSV must contain an interest_rate column.'
      )
    }

    const records = lines.slice(1).map((line, index) => {
      const values = line.split(',')

      const rateValue = values[rateIndex]?.trim()
      const rate = Number(rateValue)

      if (
        rateValue === undefined ||
        rateValue === '' ||
        !Number.isFinite(rate) ||
        rate < 0
      ) {
        throw new Error(
          `Invalid interest rate at row ${index + 2}`
        )
      }

      return {
        interest_rate: rate,
        description: descriptionIndex !== -1
          ? values[descriptionIndex]?.trim() || ''
          : '',
      }
    })

    const response = await api(`${endpoint}/import`, {
      method: 'POST',
      body: { records },
    })

    setImportMessage(
      `${response.imported} records imported successfully.`
    )

    if (response.errors?.length) {
      setImportError(response.errors.join('\n'))
    }

    await loadRecords()

  } catch (err) {
    setImportError(err.message || 'Import failed')
  } finally {
    setImporting(false)
    e.target.value = ''
  }
}


  const columns = [
    '#',
    ...fields.map((field) => field.label.toUpperCase()),
    'STATUS',
    'ACTIONS',
  ]

  const rows = records.map((record, index) => [
    index + 1,
    ...fields.map((field) => record[field.displayField || field.name] ?? '-'),
    record.status || 'Active',
    <div className="society-master-actions" key={record.id}>
      <button
        type="button"
        className="action-icon-btn"
        title="Edit"
        onClick={() => handleEdit(record)}
      >
        <Pencil size={16} />
      </button>

      <button
        type="button"
        className="action-icon-btn delete-action"
        title="Delete"
        onClick={() => handleDelete(record.id)}
      >
        <Trash2 size={16} />
      </button>
    </div>,
  ])

  return (
    <div className="society-master-page">
      <section className="gm-form-card">
        <h3>{editingId ? `Edit ${title}` : `Add ${title}`}</h3>

        <form onSubmit={handleSubmit}>
          <div className="gm-form-grid">
            {fields.map((field) => (
              <div className="gm-form-group" key={field.name}>
                <label>
                  {field.label}
                  {field.required && <span className="required">*</span>}
                </label>

                {field.type === 'select' ? (
                  <select
                    value={form[field.name] ?? ''}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required}
                  >
                    <option value="">Select {field.label}</option>
                    {(field.options || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    value={form[field.name] ?? ''}
                    placeholder={field.placeholder || `Enter ${field.label}`}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required}
                  />
                ) : (
                  <input
                    type={field.type || 'text'}
                    value={form[field.name] ?? ''}
                    placeholder={field.placeholder || `Enter ${field.label}`}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    required={field.required}
                  />
                )}
              </div>
            ))}
          </div>

          {error && <p className="gm-error">{error}</p>}

          <div className="gm-form-actions">
            <button type="submit" className="gm-save-btn" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update' : 'Save'}
            </button>

            {editingId && (
              <button
                type="button"
                className="gm-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

        {/* IMPORT SECTION */}
      {enableImport && (
        <section className="gm-import-card">

          <div className="gm-import-info">
            <FileSpreadsheet size={24} />

            <div>
              <h3>Import {title}</h3>
              <p>Upload a CSV file to import multiple records.</p>
            </div>
          </div>

          <div className="gm-import-actions">

            <button
              type="button"
              className="gm-import-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
            >
              <Upload size={17} />
              {importing ? 'Importing...' : 'Import CSV'}
            </button>

            <button
              type="button"
              className="gm-template-btn"
              onClick={handleDownloadSample}
            >
              <Download size={17} />
              Download Sample
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              hidden
              onChange={handleImport}
            />

          </div>

          {importMessage && (
            <p className="gm-import-success">{importMessage}</p>
          )}

          {importError && (
            <pre className="gm-import-error">{importError}</pre>
          )}

        </section>
      )}

      <section className="gm-table-card">
        <div className="gm-table-heading">
          <h3>Existing {title}</h3>
          <span>{records.length} Records</span>
        </div>

        {loading ? (
          <p>Loading records...</p>
        ) : records.length === 0 ? (
          <p className="empty">No records found.</p>
        ) : (
          <DataTable columns={columns} rows={rows} />
        )}
      </section>
    </div>
  )
}
