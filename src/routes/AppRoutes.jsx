
import {
  Routes,
  Route,
  Navigate,
  useSearchParams,
  useParams,
} from 'react-router-dom'

import { getUser } from '../api/client'
import { useApp } from '../context/appContext'

import ProtectedRoute from './ProtectedRoute'
import AppLayout from '../components/layout/AppLayout'

import Login from '../pages/Login'
import Dashboard from '../pages/Dashboard'
import AdminDashboard from '../pages/AdminDashboard'
import RoleDashboard from '../pages/RoleDashboard'
import HeadOffice from '../pages/HeadOffice'
import Branches from '../pages/Branches'
import Users from '../pages/Users'
import UserForm from '../pages/UserForm'
import RolesPermissions from '../pages/RolesPermissions'
import RoleForm from '../pages/RoleForm'
import BranchForm from '../pages/BranchForm'
import BranchUsers from '../pages/BranchUsers'
import FinancialYears from '../pages/FinancialYear'
import FinancialYearForm from '../pages/FinancialYearForm'
import BalanceSheet from '../pages/Masters/BalanceSheet/BalanceSheet'
import BalanceSheetCategory from '../pages/Masters/BalanceSheet/BalanceSheetCategory'
import ProfitLoss from '../pages/Masters/ProfitAndLoss/ProfitLoss'
import TradingAccounts from '../pages/Masters/TradingAccounts/TradingAccounts'
import Assets from '../pages/Masters/BalanceSheet/Assets/Assets'
import Liabilities from '../pages/Masters/BalanceSheet/Liabilities/Liabilities'
import Expenses from '../pages/Masters/ProfitAndLoss/Expenses/Expenses'
import InterestOnDeposits from '../pages/Masters/ProfitAndLoss/Expenses/InterestOnDeposits'
import InterestOnInvestments from '../pages/Masters/ProfitAndLoss/Incomes/InterestOnInvestments'
import Incomes from '../pages/Masters/ProfitAndLoss/Incomes/Incomes'
import ProfitLossCategory
  from '../pages/Masters/ProfitAndLoss/ProfitLossCategory'
  import CashAccount from '../pages/Masters/BalanceSheet/Assets/CashAccountForm'
import BankAccounts from '../pages/Masters/BalanceSheet/Assets/BankAccountsForm'
import Investments from '../pages/Masters/BalanceSheet/Assets/InvestmentsForm'
import LoansAndAdvances from '../pages/Masters/BalanceSheet/Assets/LoansAndAdvancesForm'
import FixedAsset from '../pages/Masters/BalanceSheet/Assets/FixedAssetForm'
import CurrentAsset from '../pages/Masters/BalanceSheet/Assets/CurrentAssetForm'
import OtherAssets from '../pages/Masters/BalanceSheet/Assets/OtherAssetsForm'


import ShareCapital from '../pages/Masters/BalanceSheet/Liabilities/ShareCapitalForm'
import ReserveAndSurplus from '../pages/Masters/BalanceSheet/Liabilities/ReserveAndSurplusForm'
import DepositsTabs from '../pages/Masters/BalanceSheet/Liabilities/Deposits/DepositsTabs'
import Borrowings from '../pages/Masters/BalanceSheet/Liabilities/BorrowingsForm'
import BillsAndPayables from '../pages/Masters/BalanceSheet/Liabilities/BillsAndPayablesForm'
import CurrentLiabilities from '../pages/Masters/BalanceSheet/Liabilities/CurrentLiabilitiesForm'
import OtherLiabilities from '../pages/Masters/BalanceSheet/Liabilities/OtherLiabilitiesForm'


import City from '../pages/Masters/GeneralMasters/City'
import Taluk from '../pages/Masters/GeneralMasters/Taluk'
import District from '../pages/Masters/GeneralMasters/District'
import State from '../pages/Masters/GeneralMasters/State'
import Designation from '../pages/Masters/GeneralMasters/Designation'
import Religion from '../pages/Masters/GeneralMasters/Religion'
import Caste from '../pages/Masters/GeneralMasters/Caste'
import CasteCategory from '../pages/Masters/GeneralMasters/CasteCategory'
import CitizenType from '../pages/Masters/GeneralMasters/CitizenType'
import GeneralMasterCrud from '../pages/Masters/GeneralMasters/GeneralMasterCrud'

import MemberCategory from '../pages/Masters/SocietyMasters/MemberCategory'
import Directors from '../pages/Masters/SocietyMasters/Directors'
import Customers from '../pages/Masters/SocietyMasters/Customers'
import InterestRates from '../pages/Masters/SocietyMasters/InterestRates'
import FormerTypes from '../pages/Masters/SocietyMasters/FormerTypes'
import OrnamentTypes from '../pages/Masters/SocietyMasters/OrnamentTypes'
import DocumentType from '../pages/Masters/SocietyMasters/DocumentType'
import LandTypes from '../pages/Masters/SocietyMasters/LandTypes'
import PropertyTypes from '../pages/Masters/SocietyMasters/PropertyTypes'
import MeetingTypes from '../pages/Masters/SocietyMasters/MeetingTypes'
import Purposes from '../pages/Masters/SocietyMasters/Purposes'
import VehicleTypes from '../pages/Masters/SocietyMasters/VehicleTypes'
import LockerTypes from '../pages/Masters/SocietyMasters/LockerTypes'
import LockerNos from '../pages/Masters/SocietyMasters/LockerNos'
import AccountNo from '../pages/Masters/SocietyMasters/AccountNo'
import MemberNo from '../pages/Masters/SocietyMasters/MemberNo'
import Configurations from '../pages/Masters/SocietyMasters/Configurations'
import InterestOnLoans from '../pages/Masters/ProfitAndLoss/Incomes/InterestOnLoans'
import InterestOnOthers from '../pages/Masters/ProfitAndLoss/Incomes/InterestOnOthersForm'

function getRole() {
  const user = getUser()

  return String(user?.role || user?.role_name || '')
    .trim()
    .toLowerCase()
}

function SuperAdminOnly({ children }) {
  if (getRole() !== 'super admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function AdminOrSuperAdminOnly({ children }) {
  const role = getRole()

  if (role !== 'admin' && role !== 'super admin') {
    return <Navigate to="/role-dashboard" replace />
  }

  return children
}

// Admin and Super Admin can access Users.
// Other roles need at least one customer permission.
function UsersPermissionOnly({ children }) {
  const { can } = useApp()
  const role = getRole()

  const isPrivileged =
    role === 'admin' || role === 'super admin'

  const hasCustomerPermission = [
    'View Customers',
    'Create Customers',
    'Edit Customers',
  ].some((permission) => can(permission))

  if (!isPrivileged && !hasCustomerPermission) {
    return <Navigate to="/role-dashboard" replace />
  }

  return children
}

// Staff creation: Admin/Super Admin only.
// Customer creation: Create Customers permission.
function UserCreatePermissionOnly({ children }) {
  const { can } = useApp()
  const [searchParams] = useSearchParams()

  const role = getRole()
  const isSuperAdmin = role === 'super admin'
  const isAdmin = role === 'admin'

  const requestedType = searchParams.get('type')

  // If no type is specified, choose the type the user can create.
  const userType =
    requestedType ||
    (can('Create Customers') && !isAdmin && !isSuperAdmin
      ? 'Customer'
      : 'Staff')

  const isCustomer = userType.toLowerCase() === 'customer'

  const allowed =
    isSuperAdmin ||
    (isAdmin && true) ||
    (isCustomer && can('Create Customers'))

  if (!allowed) {
    return <Navigate to="/users" replace />
  }

  return children
}

// Staff editing: Admin/Super Admin.
// Customer editing: Edit Customers permission.
function UserEditPermissionOnly({ children }) {
  const { can, users = [] } = useApp()
  const { id } = useParams()

  const role = getRole()

  if (role === 'super admin') {
    return children
  }

  const selectedUser = users.find(
    (user) => String(user.id) === String(id)
  )

  if (!selectedUser) {
    return <Navigate to="/users" replace />
  }

  const isCustomer =
    String(selectedUser.user_type || '').toLowerCase() === 'customer'

  if (isCustomer) {
    if (!can('Edit Customers')) {
      return <Navigate to="/users" replace />
    }
  } else if (role !== 'admin') {
    return <Navigate to="/users" replace />
  }

  return children
}

function AdminDashboardOnly() {
  if (getRole() !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <AdminDashboard />
}

function SuperAdminDashboardOnly() {
  if (getRole() !== 'super admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <Dashboard />
}

function RoleDashboardOnly() {
  const role = getRole()

  if (!role) {
    return <Navigate to="/login" replace />
  }

  if (role === 'admin' || role === 'super admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <RoleDashboard />
}

function DashboardRedirect() {
  const role = getRole()

  if (role === 'super admin') {
    return <Navigate to="/superadmin-dashboard" replace />
  }

  if (role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />
  }

  if (role) {
    return <Navigate to="/role-dashboard" replace />
  }

  return <Navigate to="/login" replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>

          {/* Dashboards */}
          <Route
            path="/dashboard"
            element={<DashboardRedirect />}
          />

          <Route
            path="/superadmin-dashboard"
            element={<SuperAdminDashboardOnly />}
          />

          <Route
            path="/admin-dashboard"
            element={<AdminDashboardOnly />}
          />

          <Route
            path="/role-dashboard"
            element={<RoleDashboardOnly />}
          />

          {/* Users and Customers */}
          <Route
            path="/users"
            element={
              <UsersPermissionOnly>
                <Users />
              </UsersPermissionOnly>
            }
          />

          <Route
            path="/users/new"
            element={
              <UsersPermissionOnly>
                <UserCreatePermissionOnly>
                  <UserForm />
                </UserCreatePermissionOnly>
              </UsersPermissionOnly>
            }
          />

          <Route
            path="/users/edit/:id"
            element={
              <UsersPermissionOnly>
                <UserEditPermissionOnly>
                  <UserForm />
                </UserEditPermissionOnly>
              </UsersPermissionOnly>
            }
          />

          {/* Roles */}
          <Route
            path="/roles"
            element={
              <AdminOrSuperAdminOnly>
                <RolesPermissions />
              </AdminOrSuperAdminOnly>
            }
          />

          <Route
            path="/roles/edit/:id"
            element={
              <AdminOrSuperAdminOnly>
                <RoleForm />
              </AdminOrSuperAdminOnly>
            }
          />

          <Route
            path="/roles/add"
            element={
              <SuperAdminOnly>
                <RoleForm />
              </SuperAdminOnly>
            }
          />

          {/* Super Admin only */}
          <Route
            path="/head-office"
            element={
              <SuperAdminOnly>
                <HeadOffice />
              </SuperAdminOnly>
            }
          />

          <Route
            path="/branches"
            element={
              <SuperAdminOnly>
                <Branches />
              </SuperAdminOnly>
            }
          />

          <Route
            path="/branchform"
            element={
              <SuperAdminOnly>
                <BranchForm />
              </SuperAdminOnly>
            }
          />


<Route
  path="/financial-years"
  element={
    <SuperAdminOnly>
      <FinancialYears />
    </SuperAdminOnly>
  }
/>

<Route
  path="/financial-years/new"
  element={
    <SuperAdminOnly>
      <FinancialYearForm />
    </SuperAdminOnly>
  }
/>

<Route
  path="/financial-years/edit/:id"
  element={
    <SuperAdminOnly>
      <FinancialYearForm />
    </SuperAdminOnly>
  }
/>

          <Route
            path="/manageusers/:id"
            element={
              <SuperAdminOnly>
                <BranchUsers />
              </SuperAdminOnly>
            }
          />

                    {/* Masters */}

          {/* Balance Sheet */}
<Route
  path="/masters/balance-sheet"
  element={
    <AdminOrSuperAdminOnly>
      <BalanceSheet />
    </AdminOrSuperAdminOnly>
  }
/>

{/* Balance Sheet - Assets */}

<Route
  path="/masters/balance-sheet/assets"
  element={
    <AdminOrSuperAdminOnly>
      <Assets />
    </AdminOrSuperAdminOnly>
  }
/>

<Route
  path="/masters/balance-sheet/assets/cash-account"
  element={<AdminOrSuperAdminOnly><CashAccount /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/assets/bank-accounts"
  element={<AdminOrSuperAdminOnly><BankAccounts /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/assets/investments"
  element={<AdminOrSuperAdminOnly><Investments /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/assets/loans-and-advances"
  element={<AdminOrSuperAdminOnly><LoansAndAdvances /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/assets/fixed-asset"
  element={<AdminOrSuperAdminOnly><FixedAsset /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/assets/current-asset"
  element={<AdminOrSuperAdminOnly><CurrentAsset /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/assets/other-assets"
  element={<AdminOrSuperAdminOnly><OtherAssets /></AdminOrSuperAdminOnly>}
/>


{/* Balance Sheet - Liabilities */}
<Route
  path="/masters/balance-sheet/liabilities"
  element={
    <AdminOrSuperAdminOnly>
      <Liabilities />
    </AdminOrSuperAdminOnly>
  }
/>
{/* Balance Sheet - Liability Categories */}

<Route
  path="/masters/balance-sheet/liabilities/share-capital"
  element={<AdminOrSuperAdminOnly><ShareCapital /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/liabilities/reserve-and-surplus"
  element={<AdminOrSuperAdminOnly><ReserveAndSurplus /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/liabilities/deposits"
  element={
    <AdminOrSuperAdminOnly>
      <DepositsTabs />
    </AdminOrSuperAdminOnly>
  }
/>

<Route
  path="/masters/balance-sheet/liabilities/borrowings"
  element={<AdminOrSuperAdminOnly><Borrowings /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/liabilities/bills-and-payables"
  element={<AdminOrSuperAdminOnly><BillsAndPayables /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/liabilities/current-liabilities"
  element={<AdminOrSuperAdminOnly><CurrentLiabilities /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/liabilities/other-liabilities"
  element={<AdminOrSuperAdminOnly><OtherLiabilities /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/balance-sheet/:type/:category"
  element={
    <AdminOrSuperAdminOnly>
      <BalanceSheetCategory />
    </AdminOrSuperAdminOnly>
  }
/>

{/* Profit & Loss */}
<Route
  path="/masters/profit-loss"
  element={
    <AdminOrSuperAdminOnly>
      <ProfitLoss />
    </AdminOrSuperAdminOnly>
  }
/>

{/* Profit & Loss - Expenses */}
<Route
  path="/masters/profit-loss/expenses"
  element={
    <AdminOrSuperAdminOnly>
      <Expenses />
    </AdminOrSuperAdminOnly>
  }
/>

{/* Profit & Loss - Interest On Deposits */}
<Route
  path="/masters/profit-loss/expenses/interest-on-deposits"
  element={
    <AdminOrSuperAdminOnly>
      <InterestOnDeposits />
    </AdminOrSuperAdminOnly>
  }
/>

{/* Profit & Loss - Incomes */}
<Route
  path="/masters/profit-loss/incomes"
  element={
    <AdminOrSuperAdminOnly>
      <Incomes />
    </AdminOrSuperAdminOnly>
  }
/>

{/* Profit & Loss - Interest On Others */}
<Route
  path="/masters/profit-loss/incomes/interest-on-others"
  element={
    <AdminOrSuperAdminOnly>
      <InterestOnOthers />
    </AdminOrSuperAdminOnly>
  }
/>

        <Route
  path="/masters/profit-loss/incomes/interest-on-loans"
  element={<InterestOnLoans />}
/>

{/* Profit & Loss - Interest On Investments */}
<Route
  path="/masters/profit-loss/incomes/interest-on-investments"
  element={
    <AdminOrSuperAdminOnly>
      <InterestOnInvestments />
    </AdminOrSuperAdminOnly>
  }
/>

<Route
  path="/masters/profit-loss/:type/:category"
  element={
    <AdminOrSuperAdminOnly>
      <ProfitLossCategory />
    </AdminOrSuperAdminOnly>
  }
/>


{/* Trading Accounts */}

          <Route
            path="/masters/trading-accounts"
            element={
              <AdminOrSuperAdminOnly>
                <TradingAccounts />
              </AdminOrSuperAdminOnly>
            }
          />

{/* General Masters */}
<Route
  path="/masters/general-masters/city"
  element={<AdminOrSuperAdminOnly><City /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/taluk"
  element={<AdminOrSuperAdminOnly><Taluk /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/district"
  element={<AdminOrSuperAdminOnly><District /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/state"
  element={<AdminOrSuperAdminOnly><State /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/designation"
  element={<AdminOrSuperAdminOnly><Designation /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/religion"
  element={<AdminOrSuperAdminOnly><Religion /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/caste"
  element={<AdminOrSuperAdminOnly><Caste /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/caste-category"
  element={<AdminOrSuperAdminOnly><CasteCategory /></AdminOrSuperAdminOnly>}
/>
<Route
  path="/masters/general-masters/citizen-type"
  element={<AdminOrSuperAdminOnly><CitizenType /></AdminOrSuperAdminOnly>}
/>

{/* Society Masters */}

<Route
  path="/masters/society-masters/member-category"
  element={<AdminOrSuperAdminOnly><MemberCategory /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/directors"
  element={<AdminOrSuperAdminOnly><Directors /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/customers"
  element={<AdminOrSuperAdminOnly><Customers /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/interest-rates"
  element={<AdminOrSuperAdminOnly><InterestRates /></AdminOrSuperAdminOnly>}
/>


<Route
  path="/masters/society-masters/former-types"
  element={<AdminOrSuperAdminOnly><FormerTypes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/ornament-types"
  element={<AdminOrSuperAdminOnly><OrnamentTypes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/document-type"
  element={<AdminOrSuperAdminOnly><DocumentType /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/land-types"
  element={<AdminOrSuperAdminOnly><LandTypes /></AdminOrSuperAdminOnly>}
/>

{/* Additional Society Masters */}

<Route
  path="/masters/society-masters/property-types"
  element={<AdminOrSuperAdminOnly><PropertyTypes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/meeting-types"
  element={<AdminOrSuperAdminOnly><MeetingTypes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/purposes"
  element={<AdminOrSuperAdminOnly><Purposes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/vehicle-types"
  element={<AdminOrSuperAdminOnly><VehicleTypes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/locker-types"
  element={<AdminOrSuperAdminOnly><LockerTypes /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/locker-nos"
  element={<AdminOrSuperAdminOnly><LockerNos /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/account-nos"
  element={<AdminOrSuperAdminOnly><AccountNo /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/member-nos"
  element={<AdminOrSuperAdminOnly><MemberNo /></AdminOrSuperAdminOnly>}
/>

<Route
  path="/masters/society-masters/configurations"
  element={<AdminOrSuperAdminOnly><Configurations /></AdminOrSuperAdminOnly>}
/>

        </Route>
      </Route>


      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  )
}
