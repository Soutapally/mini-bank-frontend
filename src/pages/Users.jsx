
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import UserTable from '../components/common/UserTable'
import { useApp } from '../context/appContext'
import { getUser } from '../api/client'

export default function Users() {
  const navigate = useNavigate()
  const { users = [], can } = useApp()

  const currentUser = getUser()

  const role = String(
    currentUser?.role || currentUser?.role_name || ''
  ).trim().toLowerCase()

  const isSuperAdmin = role === 'super admin'
  const isAdmin = role === 'admin'
  const isAccountant = role === 'accountant'

  // Admin and Super Admin can create staff.
  const canCreateStaff = isSuperAdmin || isAdmin

  // Customer creation depends on the configured permission.
  const canCreateCustomer =
    isSuperAdmin || can('Create Customers')

  // Show one button if the user can create either type.
  const canCreateUser =
    canCreateStaff || canCreateCustomer

  const handleAdd = () => {
    if (isAccountant) {
      navigate('/users/new?type=Customer')
    } else {
      navigate('/users/new')
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb="Administration"
        title="Users"
        subtitle="Manage staff and customers across all branches"
        actions={
          canCreateUser && (
            <button
              type="button"
              className="btn p"
              onClick={handleAdd}
            >
              + Add User
            </button>
          )
        }
      />

      <UserTable
        users={users}
        placeholder="Search users…"
        onEdit={(user) =>
          navigate(`/users/edit/${user.id}`)
        }
      />
    </>
  )
}
