
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import { useApp } from '../context/appContext'

export default function FinancialYears() {
  const navigate = useNavigate()
  const { financialYears = [] } = useApp()
  const [search, setSearch] = useState('')

  const filteredYears = financialYears.filter((year) =>
    year.name?.toLowerCase().includes(search.toLowerCase())
  )

  const formatDate = (date) => {
    if (!date) return '-'
    const [year, month, day] = date.split('-')
    return `${day}-${month}-${year}`
  }

  return (
    <>
      <PageHeader
        breadcrumb="Organization / Financial Years"
        title="Financial Years"
        subtitle={`${financialYears.length} financial years`}
        actions={
          <button
            className="btn p"
            onClick={() => navigate('/financial-years/new')}
          >
            + Add Financial Year
          </button>
        }
      />

      <div
        style={{
          background: '#fff',
          padding: 24,
          borderRadius: 10,
          border: '1px solid #e3eaf6',
        }}
      >
        <input
          placeholder="Search financial years..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: 12,
            width: '100%',
            maxWidth: 430,
            border: '1px solid #d6dfef',
            borderRadius: 6,
            marginBottom: 20,
          }}
        />

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
            }}
          >
            <thead>
              <tr style={{ background: '#edf3fc', textAlign: 'left' }}>
                {[
                  'FINANCIAL YEAR',
                  'SHORT NAME',
                  'START DATE',
                  'END DATE',
                  'STATUS',
                  'OPEN',
                  'ACTIONS',
                ].map((heading) => (
                  <th key={heading} style={{ padding: 14 }}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredYears.map((year) => (
                <tr
                  key={year.id}
                  style={{ borderBottom: '1px solid #e3eaf6' }}
                >
                  <td style={{ padding: 14 }}>
                    <strong>{year.name}</strong>
                  </td>

                  <td>{year.shortName || '-'}</td>
                  <td>{formatDate(year.startDate)}</td>
                  <td>{formatDate(year.endDate)}</td>

                  <td>
                    <span style={{
                      color: year.status === 'Active'
                        ? '#059669' : '#dc2626',
                      fontWeight: 600,
                    }}>
                      {year.status}
                    </span>
                  </td>

                  <td>{year.isOpen ? 'Open' : 'Closed'}</td>

                  <td>
                    <button
                      className="btn s"
                      onClick={() =>
                        navigate(`/financial-years/edit/${year.id}`)
                      }
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}

              {filteredYears.length === 0 && (
                <tr>
                  <td colSpan={7} style={{
                    padding: 30,
                    textAlign: 'center',
                  }}>
                    No financial years found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
