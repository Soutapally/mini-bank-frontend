
import PageHeader from '../components/common/PageHeader'
import { getUser } from '../api/client'

export default function RoleDashboard() {
  const user = getUser()

  const name = user?.name || 'User'
  const role = user?.role || user?.role_name || 'Staff'

  return (
    <PageHeader
      breadcrumb="Main"
      title="Dashboard"
      subtitle={`Welcome back, ${name} · ${role}`}
    />
  )
}
