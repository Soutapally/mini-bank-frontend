
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import { getUser } from '../api/client'
import { useApp } from '../context/appContext'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const user = getUser()

  const { users = [], roles = [] } = useApp()

  const cards = [
    {
      title: 'Users',
      icon: '👥',
      count: users.length,
      countLabel: 'Total users',
      path: '/users',
      borderColor: '#2161df',
    },
    {
      title: 'Roles & Permissions',
      icon: '🪪',
      count: roles.length,
      countLabel: 'Total roles',
      path: '/roles',
      borderColor: '#00a35a',
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumb="Main"
        title="Admin Dashboard"
        subtitle={`Welcome back, ${user?.name || 'Admin'}`}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 300px)',
gap: 16,
marginTop: 16,
        }}
      >
        {cards.map((item) => (
          <Card key={item.title}>
            <div
              onClick={() => navigate(item.path)}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  navigate(item.path)
                }
              }}
              style={{
                padding: 18,
                borderTop: `4px solid ${item.borderColor}`,
                borderRadius: 8,
                minHeight: 155,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#edf3ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  marginBottom: 10,
                }}
              >
                {item.icon}
              </div>

              <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>
                {item.title}
              </h3>

              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  margin: '2px 0 5px',
                  color: '#102f63',
                }}
              >
                {item.count}
              </div>

              <div className="mu" style={{ fontSize: 12 }}>
                {item.countLabel}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
