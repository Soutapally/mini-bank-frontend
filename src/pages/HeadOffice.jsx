
import { useState, useEffect } from 'react'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import { api } from '../api/client'

const emptyForm = {
  name: '',
  address: '',
  contactNumber: '',
  taluk: '',
  district: '',
  state: '',
  bankRegistrationNum: '',
  panNum: '',
  gstNum: '',
  tanNum: '',
}

export default function HeadOffice() {
  const [data, setData] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadData = async () => {
    try {
      const result = await api('/head-office')
      setData(result)
    } catch (error) {
      console.error('Head Office loading error:', error)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  if (!data) return <p>Loading...</p>

  const { office, team } = data

  if (!office) return <p>Head Office details not found.</p>

  const startEditing = () => {
    setForm({
      name: office.name || '',
      address: office.address || '',
      contactNumber: office.contactNumber || '',
      taluk: office.taluk || '',
      district: office.district || '',
      state: office.state || '',
      bankRegistrationNum: office.bankRegistrationNum || '',
      panNum: office.panNum || '',
      gstNum: office.gstNum || '',
      tanNum: office.tanNum || '',
    })

    setEditing(true)
  }

  const setField = (key) => (e) =>
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }))

  const handleSave = async (e) => {
    e.preventDefault()

    if (!form.name.trim()) {
      alert('Head Office name is required')
      return
    }

    if (saving) return
    setSaving(true)

    try {
      const result = await api('/head-office', {
        method: 'PUT',
        body: form,
      })

      await loadData()
      setEditing(false)
      alert(result.message || 'Head Office updated successfully')
    } catch (error) {
      alert(error.message || 'Failed to update Head Office')
    } finally {
      setSaving(false)
    }
  }

  const details = [
    ['Name', office.name],
    ['Code', office.code],
    ['Address', office.address],
    ['Contact Number', office.contactNumber],
    ['Taluk', office.taluk],
    ['District', office.district],
    ['State', office.state],
    ['Bank Registration Number', office.bankRegistrationNum],
    ['PAN Number', office.panNum],
    ['GST Number', office.gstNum],
    ['TAN Number', office.tanNum],
    ['Opening Date', office.openedOn],
    ['Status', <Badge>{office.status}</Badge>],
  ]

  return (
    <>
      <PageHeader
        breadcrumb="Organization"
        title="Head Office"
        subtitle="Only one head office exists in the organization"
      />

      <div className="al in">
        🔒 There is only <b>one</b>&nbsp;Head Office.
        It cannot be added or deleted — only edited.
      </div>

      <div className="g k2">
        <Card
          title="Head Office details"
          action={
            <button
              className="btn s"
              onClick={() =>
                editing ? setEditing(false) : startEditing()
              }
            >
              {editing ? 'Cancel' : 'Edit'}
            </button>
          }
        >
          {editing ? (
            <form onSubmit={handleSave}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
              }}>
                {[
                  ['Name', 'name'],
                  ['Address', 'address'],
                  ['Contact Number', 'contactNumber'],
                  ['Taluk', 'taluk'],
                  ['District', 'district'],
                  ['State', 'state'],
                  ['Bank Registration Number', 'bankRegistrationNum'],
                  ['PAN Number', 'panNum'],
                  ['GST Number', 'gstNum'],
                  ['TAN Number', 'tanNum'],
                ].map(([label, key]) => (
                  <div className="f" key={key}>
                    <label>{label}</label>
                    <input
                      value={form[key]}
                      onChange={setField(key)}
                      placeholder={`Enter ${label.toLowerCase()}`}
                      required={key === 'name'}
                    />
                  </div>
                ))}
              </div>

              <div style={{
                display: 'flex',
                gap: 10,
                marginTop: 24,
              }}>
                <button
                  type="submit"
                  className="btn p"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  className="btn s"
                  onClick={() => setEditing(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="kv">
              {details.map(([label, value]) => (
                <div key={label} style={{ display: 'contents' }}>
                  <dt>{label}</dt>
                  <dd>{value || '-'}</dd>
                </div>
              ))}
            </dl>
          )}
        </Card>

        <Card title="Head office team">
          {team.map((u) => (
            <div className="row" key={u.id}>
              <span>
                <b>{u.name}</b>
                <div className="sm mu">{u.email}</div>
              </span>
              <Badge>{u.role}</Badge>
            </div>
          ))}
        </Card>
      </div>
    </>
  )
}
