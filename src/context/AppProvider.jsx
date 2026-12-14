
import { useState, useCallback, useEffect } from 'react'
import { AppContext } from './appContext'
import { api, getUser  } from '../api/client'

export default function AppProvider({ children }) {
  const [branches, setBranches] = useState([])
  const [financialYears, setFinancialYears] = useState([])
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [rolePerms, setRolePerms] = useState({})
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
const [myPermissions, setMyPermissions] = useState([])
const [assets, setAssets] = useState([])
// Liability state
const [liabilities, setLiabilities] = useState([])

  const showToast = useCallback((msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2600)
  }, [])

 const loadMyPermissions = useCallback(async () => {
  try {
    const result = await api('/my-permissions')
    const permissions = result.permissions || []
    setMyPermissions(permissions)
    return permissions
  } catch (error) {
    console.error('Failed to load permissions:', error)
    setMyPermissions([])
    return []
  }
}, [])

const can = useCallback(
  (permission) => myPermissions.includes(permission),
  [myPermissions]
)

  const loadBranches = useCallback(async () => {
    try {
      const data = await api('/branches')
      setBranches(Array.isArray(data) ? data : data.branches || [])
    } catch (error) {
      console.error('Failed to load branches:', error)
      setBranches([])
    }
  }, [])

  const loadUsers = useCallback(async () => {
    try {
      const data = await api('/users')
      const userList = Array.isArray(data)
        ? data
        : Array.isArray(data?.users)
          ? data.users
          : []

      setUsers(userList)
      console.log('Users loaded:', userList.length, userList)
    } catch (error) {
      console.error('Failed to load users:', error)
      showToast(error.message || 'Failed to load users', 'er')
    }
  }, [showToast])

  const loadRoles = useCallback(async () => {
    try {
      const data = await api('/roles')
      const roleList = Array.isArray(data?.roles)
        ? data.roles
        : Array.isArray(data)
          ? data
          : []

      setRoles(roleList)

      // Store each role's assigned permissions by role name.
      const permissionsByRole = Object.fromEntries(
        roleList.map((role) => [
          role.name,
          Array.isArray(role.permissions) ? role.permissions : [],
        ])
      )

      setRolePerms(permissionsByRole)
      console.log('Roles loaded:', roleList.length, roleList)
    } catch (error) {
      console.error('Failed to load roles:', error)
      showToast(error.message || 'Failed to load roles', 'er')
    }
  }, [showToast])

useEffect(() => {
  const loadInitialData = async () => {
    try {
      const permissions = await loadMyPermissions()

      const user = getUser()

      const role = String(
        user?.role || user?.role_name || ''
      ).trim().toLowerCase()

      const isSuperAdmin = role === 'super admin'
      const isAdmin = role === 'admin'

      const canAccessUsers = [
        'View Users',
        'Create Users',
        'Edit Users',
        'View Customers',
        'Create Customers',
        'Edit Customers',
      ].some((permission) => permissions.includes(permission))

      const tasks = []

      // Branches API is Super Admin only
      if (isSuperAdmin) {
  tasks.push(loadBranches())
  tasks.push(loadFinancialYears())
}

      // Roles API is Admin and Super Admin
      if (isAdmin || isSuperAdmin) {
        tasks.push(loadRoles())
      }

      // Users API is Admin and Super Admin
      // Other roles can access it only with relevant permissions
      if (isAdmin || isSuperAdmin || canAccessUsers) {
        tasks.push(loadUsers())
      }

      await Promise.all(tasks)
    } catch (error) {
      console.error('Initial data loading error:', error)
    } finally {
      setLoading(false)
    }
  }

  loadInitialData()
}, [
  loadMyPermissions,
  loadBranches,
  loadRoles,
  loadUsers,
])

  const addBranch = async (form) => {
    try {
      const r = await api('/branches', {
        method: 'POST',
        body: form,
      })

      await loadBranches()
      showToast(r.message)
      return true
    } catch (e) {
      showToast(e.message, 'er')
      return false
    }
  }


const addUser = async (form) => {
  try {
    const result = await api('/users', {
      method: 'POST',
      body: {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        user_type: form.user_type, // IMPORTANT
        password: form.password || undefined,
        confirmPassword: form.confirmPassword || undefined,
      },
    })

    await Promise.all([
      loadUsers(),
      loadBranches(),
    ])

    showToast(result.message || 'User created successfully')
    return true
  } catch (error) {
    console.error('Failed to create user:', error)
    showToast(error.message || 'Failed to create user', 'er')
    return false
  }
}


  const addRole = async (form) => {
    try {
      const result = await api('/roles', {
        method: 'POST',
        body: form,
      })

      await loadRoles()
      showToast(result.message)
      return true
    } catch (e) {
      showToast(e.message, 'er')
      return false
    }
  }
  
const updateRole = async (id, form) => {
  try {
    const result = await api(`/roles/${id}`, {
      method: 'PUT',
      body: form,
    })

    await loadRoles()
    showToast(result.message || 'Role updated successfully')
    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}

const deleteRole = async (id) => {
  try {
    const result = await api(`/roles/${id}`, {
      method: 'DELETE',
    })

    await loadRoles()
    showToast(result.message || 'Role deleted successfully')
    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}



  
const updateUser = async (id, form) => {
  try {
    const result = await api(`/users/${id}`, {
      method: 'PUT',
      body: form,
    })

    await Promise.all([loadUsers(), loadBranches()])

    showToast(result.message || 'User updated successfully')
    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}

const deleteUser = async (id) => {
  try {
    const result = await api(`/users/${id}`, {
      method: 'DELETE',
    })

    await Promise.all([loadUsers(), loadBranches()])

    showToast(result.message || 'User deleted successfully')
    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}


  const assignUserToBranch = async (userId, branchId, roleId) => {
  try {
    const result = await api(`/users/${userId}/assign`, {
      method: 'PATCH',
      body: {
        branchId: Number(branchId),
        roleId: Number(roleId),
      },
    })

    // Refresh both lists so the UI reflects the assignment.
    await Promise.all([loadUsers(), loadBranches()])

    showToast(result.message || 'User assigned successfully')
    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}


const unassignUserFromBranch = async (userId, branchId) => {
  try {
    const result = await api(`/users/${userId}/unassign`, {
      method: 'PATCH',
      body: {
        branchId: Number(branchId),
      },
    })

    await Promise.all([
      loadUsers(),
      loadBranches(),
    ])

    showToast(
      result.message || 'User removed from branch successfully'
    )

    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}

const saveBranchMembers = async (branchId, members) => {
  try {
    const result = await api(`/users/branch/${branchId}/members`, {
      method: 'PUT',
      body: { members },
    })

    // Refresh so branchIds / branchRoleMap reflect the save
    await Promise.all([loadUsers(), loadBranches()])

    showToast(result.message || 'Branch members saved')
    return true
  } catch (e) {
    showToast(e.message, 'er')
    return false
  }
}

  const toggleUser = async (id) => {
    try {
      await api(`/users/${id}/toggle`, {
        method: 'PATCH',
      })

      await loadUsers()
    } catch (e) {
      showToast(e.message, 'er')
    }
  }

  const togglePermission = (role, perm) => {
    setRolePerms((p) => {
      const cur = p[role] || []

      return {
        ...p,
        [role]: cur.includes(perm)
          ? cur.filter((x) => x !== perm)
          : [...cur, perm],
      }
    })
  }

  const savePermissions = async (roleName) => {
    const role = roles.find((r) => r.name === roleName)

    if (!role) {
      showToast('Role not found', 'er')
      return
    }

    try {
      const r = await api(`/roles/${role.id}/permissions`, {
        method: 'PUT',
        body: {
          permissions: rolePerms[roleName] || [],
        },
      })

      showToast(r.message)
      await loadRoles()
    } catch (e) {
      showToast(e.message, 'er')
    }
  }


const loadFinancialYears = useCallback(async () => {
  try {
    const data = await api('/financial-years')
    setFinancialYears(
      Array.isArray(data) ? data : data.financialYears || []
    )
  } catch (error) {
    console.error('Failed to load financial years:', error)
    showToast(error.message, 'er')
  }
}, [showToast])

const addFinancialYear = async (form) => {
  try {
    const result = await api('/financial-years', {
      method: 'POST',
      body: form,
    })

    await loadFinancialYears()
    showToast(result.message || 'Financial year created')
    return true
  } catch (error) {
    showToast(error.message, 'er')
    return false
  }
}

const updateFinancialYear = async (id, form) => {
  try {
    const result = await api(`/financial-years/${id}`, {
      method: 'PUT',
      body: form,
    })

    await loadFinancialYears()
    showToast(result.message || 'Financial year updated')
    return true
  } catch (error) {
    showToast(error.message, 'er')
    return false
  }
}


// ================= ASSETS =================

// Load assets, optionally filtered by category
const loadAssets = useCallback(async (category) => {
  try {
    const query = category
      ? `?category=${encodeURIComponent(category)}`
      : ''

    const data = await api(`/assets${query}`)

    setAssets(
      Array.isArray(data) ? data : data.assets || []
    )
  } catch (error) {
    console.error('Failed to load assets:', error)
    showToast(error.message || 'Failed to load assets', 'er')
  }
}, [showToast])

// Create asset
const addAsset = async (form) => {
  try {
    const result = await api('/assets', {
      method: 'POST',
      body: form,
    })

    await loadAssets(form.category)

    showToast(result.message || 'Asset created successfully')
    return true
  } catch (error) {
    showToast(error.message || 'Failed to create asset', 'er')
    return false
  }
}

// Update asset
const updateAsset = async (id, form) => {
  try {
    const result = await api(`/assets/${id}`, {
      method: 'PUT',
      body: form,
    })

    await loadAssets(form.category)

    showToast(result.message || 'Asset updated successfully')
    return true
  } catch (error) {
    showToast(error.message || 'Failed to update asset', 'er')
    return false
  }
}

// Delete asset
const deleteAsset = async (id, category) => {
  try {
    const result = await api(`/assets/${id}`, {
      method: 'DELETE',
    })

    await loadAssets(category)

    showToast(result.message || 'Asset deleted successfully')
    return true
  } catch (error) {
    showToast(error.message || 'Failed to delete asset', 'er')
    return false
  }
}


// Load liabilities
const loadLiabilities = useCallback(async (category) => {
  try {
    const query = category
      ? `?category=${encodeURIComponent(category)}`
      : ''

    const data = await api(`/liabilities${query}`)

    setLiabilities(
      Array.isArray(data) ? data : data.liabilities || []
    )
  } catch (error) {
    console.error('Failed to load liabilities:', error)
    showToast(error.message || 'Failed to load liabilities', 'er')
  }
}, [showToast])

// Add liability
const addLiability = async (form) => {
  try {
    const result = await api('/liabilities', {
      method: 'POST',
      body: form,
    })

    await loadLiabilities(form.category)
    showToast(result.message || 'Liability created successfully')

    return true
  } catch (error) {
    showToast(error.message || 'Failed to create liability', 'er')
    return false
  }
}

// Update liability
const updateLiability = async (id, form) => {
  try {
    const result = await api(`/liabilities/${id}`, {
      method: 'PUT',
      body: form,
    })

    await loadLiabilities(form.category)
    showToast(result.message || 'Liability updated successfully')

    return true
  } catch (error) {
    showToast(error.message || 'Failed to update liability', 'er')
    return false
  }
}

// Delete liability
const deleteLiability = async (id, category) => {
  try {
    const result = await api(`/liabilities/${id}`, {
      method: 'DELETE',
    })

    await loadLiabilities(category)
    showToast(result.message || 'Liability deleted successfully')

    return true
  } catch (error) {
    showToast(error.message || 'Failed to delete liability', 'er')
    return false
  }
}



  return (
    <AppContext.Provider
      value={{
        branches,
        users,
        roles,
        rolePerms,
        addBranch,
        addUser,
        addRole,
        updateRole,
        deleteRole,
        toggleUser,
        togglePermission,
        savePermissions,
        assignUserToBranch,
         unassignUserFromBranch,
         saveBranchMembers,   
        showToast,
        updateUser,
        deleteUser,
        myPermissions,
        can,
        loadMyPermissions,
        financialYears,
loadFinancialYears,
addFinancialYear,
updateFinancialYear,
assets,
loadAssets,
addAsset,
updateAsset,
deleteAsset,
liabilities,
loadLiabilities,
addLiability,
updateLiability,
deleteLiability,
      }}
    >
      {loading ? (
        <p style={{ padding: 24 }}>Loading…</p>
      ) : (
        children
      )}

      {toast && (
        <div className={`al ${toast.type} toast`}>
          {toast.type === 'ok' ? '✔' : '⚠'} {toast.msg}
        </div>
      )}
    </AppContext.Provider>
  )
}
