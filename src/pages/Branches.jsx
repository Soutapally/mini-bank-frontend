import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import FilterBar from '../components/common/FilterBar'
import DataTable from '../components/common/DataTable'
import Badge from '../components/common/Badge'
import { useApp } from '../context/appContext'
import { HQ } from '../data/mockData'

export default function Branches() {
  const navigate = useNavigate()
  const { branches = [], users = [] } = useApp()

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All statuses')

  const filtered = branches.filter(
    (branch) =>
      (status === 'All statuses' || branch.status === status) &&
      `${branch.code || ''} ${branch.name || ''} ${
        branch.area || ''
      } ${branch.district || ''}`
        .toLowerCase()
        .includes(q.toLowerCase())
  )

  const rows = filtered.map((branch) => {
    // Count each user once per branch using the assignment array.
    const calculatedStaffCount = users.filter((user) =>
      (user.branchIds || []).some(
        (id) => Number(id) === Number(branch.id)
      )
    ).length

    // Prefer the count returned by the branches API.
    const staffCount =
      branch.staff !== undefined && branch.staff !== null
        ? Number(branch.staff)
        : calculatedStaffCount

    return [
      branch.code || '—',
      <b key={`name-${branch.id}`}>{branch.name}</b>,
      branch.area || '—',
      branch.district || '—',
      HQ,
      staffCount,
      branch.opened || '—',
      <Badge key={`status-${branch.id}`}>
        {branch.status || 'Active'}
      </Badge>,
      <button
        key={`manage-${branch.id}`}
        type="button"
        className="btn p s"
        onClick={() => navigate(`/manageusers/${branch.id}`)}
      >
        Manage Users
      </button>,
    ]
  })

  return (
    <>
      <PageHeader
        breadcrumb="Organization"
        title="Branches"
        subtitle={`${branches.length} branches under Head Office`}
        actions={
          <button
            type="button"
            className="btn p"
            onClick={() => navigate('/branchform')}
          >
            + Add Branch
          </button>
        }
      />

      <Card flush>
        <FilterBar
          placeholder="Search branches..."
          search={q}
          onSearch={setQ}
          status={status}
          onStatus={setStatus}
        />

        <DataTable
          columns={[
            'Code',
            'Branch',
            'Village / Area',
            'District',
            'Parent',
            'Staff',
            'Opened',
            'Status',
            'Actions',
          ]}
          rows={rows}
        />
      </Card>
    </>
  )
}