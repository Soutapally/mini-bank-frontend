
import { useCallback, useEffect, useState, useRef } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import DataTable from '../../../components/common/DataTable'
import { api } from '../../../api/client'
import './GeneralMasterCrud.css'
import * as XLSX from 'xlsx'

export default function GeneralMasterCrud({
  title,
  masterType,
  fields = [],
allowImport = false,
}) {
  const initialForm = () =>
    Object.fromEntries(fields.map((field) => [field.name, '']))

  const [form, setForm] = useState(initialForm)
  const [records, setRecords] = useState([])
  const [parentOptions, setParentOptions] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
const importInputRef = useRef(null)
const [importing, setImporting] = useState(false)
const [importFile, setImportFile] = useState(null)

const parseCSV = (text) => {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) {
    throw new Error('CSV file has no data rows')
  }

  const parseLine = (line) => {
    const values = []
    let value = ''
    let quoted = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]

      if (char === '"' && line[i + 1] === '"' && quoted) {
        value += '"'
        i++
      } else if (char === '"') {
        quoted = !quoted
      } else if (char === ',' && !quoted) {
        values.push(value.trim())
        value = ''
      } else {
        value += char
      }
    }

    values.push(value.trim())
    return values
  }

  const headers = parseLine(lines[0]).map((h) => h.toLowerCase())
  return lines.slice(1)
    .filter((line) => line.trim())
    .map((line) => {
      const values = parseLine(line)
      return Object.fromEntries(
        headers.map((header, index) => [header, values[index] || ''])
      )
    })
}

const handleImport = async () => {
  if (!importFile) {
    setError('Please select a file first')
    return
  }

  setError('')
  setImporting(true)

  try {
    const extension = importFile.name.split('.').pop().toLowerCase()
    let rows = []

    if (extension === 'csv') {
      rows = parseCSV(await importFile.text())
    } else if (extension === 'xlsx' || extension === 'xls') {
      const data = await importFile.arrayBuffer()
      const workbook = XLSX.read(data, { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]

      rows = XLSX.utils.sheet_to_json(sheet, {
        defval: '',
        raw: false,
      })
    } else {
      throw new Error('Please select a CSV or Excel file')
    }

    const normalizedRows = rows.map((row) =>
      Object.fromEntries(
        Object.entries(row).map(([key, value]) => [
          key.trim().toLowerCase().replace(/[\s_-]/g, ''),
          value,
        ])
      )
    )

    const payloadRows = normalizedRows.map((row) => ({
      name: row.name,
      code: row.code || null,
      taluk: row.taluk || row.parentname || '',
      casteCategory:
        row.castecategory || row.parentname || '',
    }))

    const response = await api(`/general-masters/import/${masterType}`, {
      method: 'POST',
      body: {
        records: payloadRows,
      },
    })

    alert(response.message || 'Import successful')

    setImportFile(null)
    await loadRecords()
    await loadParentOptions()
  } catch (err) {
    setError(err.message || 'Import failed')
  } finally {
    setImporting(false)
  }
}

  const loadRecords = useCallback(async () => {
    setLoading(true)
    try {
      const response = await api(`/general-masters/${masterType}`)
      setRecords(response.records || [])
    } catch (err) {
      setError(err.message || `Failed to load ${title}`)
    } finally {
      setLoading(false)
    }
  }, [masterType, title])

  const loadParentOptions = useCallback(async () => {
    const parentFields = fields.filter(
      (field) => field.type === 'parent'
    )

    const options = {}

    await Promise.all(
      parentFields.map(async (field) => {
        const response = await api(
          `/general-masters/${field.parentType}`
        )
        options[field.name] = response.records || []
      })
    )

    setParentOptions(options)
  }, [fields])

  useEffect(() => {
    loadRecords()
    loadParentOptions().catch((err) => {
      setError(err.message || 'Failed to load dropdown options')
    })
  }, [loadRecords, loadParentOptions])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm())
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

const payload = {
  master_type: masterType,
  name: String(form.name || '').trim(),
  code: String(form.code || '').trim() || null,
  description: String(form.description || '').trim() || null,
  parent_id: null,
  religion_id: null,
}

fields
  .filter((field) => field.type === 'parent')
  .forEach((field) => {
    payload[field.name] = form[field.name]
      ? Number(form[field.name])
      : null
  })

    try {
      if (editingId) {
        await api(`/general-masters/${editingId}`, {
          method: 'PUT',
          body: payload,
        })
      } else {
        await api('/general-masters', {
          method: 'POST',
          body: payload,
        })
      }

      resetForm()
      await loadRecords()
      await loadParentOptions()
    } catch (err) {
      setError(err.message || `Failed to save ${title}`)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (record) => {
    const updatedForm = initialForm()

    fields.forEach((field) => {
      if (field.type === 'parent') {
  updatedForm[field.name] = record[field.name]
    ? String(record[field.name])
    : ''
      } else {
        updatedForm[field.name] = record[field.name] || ''
      }
    })

    setForm(updatedForm)
    setEditingId(record.id)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${record.name}?`
    )

    if (!confirmed) return

    setError('')

    try {
      await api(`/general-masters/${record.id}`, {
        method: 'DELETE',
      })

      await loadRecords()
      await loadParentOptions()
    } catch (err) {
      setError(err.message || `Failed to delete ${title}`)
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

    ...fields.map((field) => {
     if (field.type === 'parent') {
  if (field.name === 'religion_id') {
    return record.religion_name || '-'
  }

  if (field.name === 'parent_id') {
    return record.parent_name || '-'
  }

  return '-'
}

      return record[field.name] || '-'
    }),

    <span
      className={`badge ${
        record.status === 'Active' ? 'success' : 'muted'
      }`}
    >
      {record.status || 'Active'}
    </span>,

    <div className="fl bank-account-actions">
      <button
        type="button"
        className="action-icon-btn"
        title="Edit"
        onClick={() => handleEdit(record)}
      >
        <Pencil size={18} />
      </button>

      <button
        type="button"
        className="action-icon-btn delete-action"
        title="Delete"
        onClick={() => handleDelete(record)}
      >
        <Trash2 size={18} />
      </button>
    </div>,
  ])

  return (
    <div className="general-master-page">
      <div className="page-header">
        <div>
          <h2>{title} Master</h2>
          <p>Add and manage {title.toLowerCase()} details.</p>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="gm-form-card">
        <h3>{editingId ? `Edit ${title}` : `Add ${title}`}</h3>

        <form onSubmit={handleSubmit}>
          <div className="gm-form-grid">
            {fields.map((field) => (
              <div className="gm-form-group" key={field.name}>
                <label>
                  {field.label}
                  {field.required && <span className="required">*</span>}
                </label>

                {field.type === 'parent' ? (
                  <select
                    name={field.name}
                    value={form[field.name] || ''}
                    onChange={handleChange}
                    required={field.required !== false}
                  >
                    <option value="">
                      Select {field.label}
                    </option>

                    {(parentOptions[field.name] || []).map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                ) : field.name === 'description' ? (
                  <textarea
                    name={field.name}
                    value={form[field.name] || ''}
                    onChange={handleChange}
                    placeholder={`Enter ${field.label}`}
                    rows={3}
                  />
                ) : (
                  <input
                    type="text"
                    name={field.name}
                    value={form[field.name] || ''}
                    onChange={handleChange}
                    placeholder={`Enter ${field.label}`}
                    required={Boolean(field.required)}
                  />
                )}
              </div>
            ))}
          </div>

          {error && (
            <div className="gm-error">
              {error}
            </div>
          )}

          <div className="gm-form-actions">
            {editingId && (
              <button
                type="button"
                className="gm-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="gm-save-btn"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update'
                  : 'Save'}
            </button>
          </div>
        </form>
      </div>

{allowImport && (
  <div className="gm-form-card gm-import-card">
    <h3>Import {title} Records</h3>

    <p>Upload a CSV file containing the records you want to import.</p>

    <div className="gm-import-controls">
      <input
  ref={importInputRef}
  type="file"
  accept=".csv,.xlsx,.xls"
  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
/>

     <button
  type="button"
  className="gm-save-btn"
  onClick={handleImport}
  disabled={importing || !importFile}
>
  {importing ? 'Importing...' : 'Import File'}
</button>
    </div>
  </div>
)}

      {/* Existing Records Table */}
      <div className="gm-table-card">
        <div className="gm-table-header">
          <h3>Existing {title}s</h3>
          <span>{records.length} Records</span>
        </div>

        {loading ? (
          <div className="empty">Loading records...</div>
        ) : records.length === 0 ? (
          <div className="empty">
            No {title.toLowerCase()} records found.
          </div>
        ) : (
          <div className="cd">
            <DataTable columns={columns} rows={rows} />
          </div>
        )}
      </div>
    </div>
  )
}
