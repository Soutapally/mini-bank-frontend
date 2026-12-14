
import { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'

import { clearSession, getUser } from '../../api/client'
import { useApp } from '../../context/appContext'

export default function Sidebar({ open, onNavigate }) {
  const user = getUser()
  const navigate = useNavigate()
  const location = useLocation()
  const { can } = useApp()

  const role = String(
    user?.role || user?.role_name || ''
  ).trim().toLowerCase()

  const isSuperAdmin = role === 'super admin'
  const isAdmin = role === 'admin'

  // Menu states
  const [accountsOpen, setAccountsOpen] = useState(
    location.pathname.startsWith('/masters/balance-sheet') ||
    location.pathname.startsWith('/masters/profit-loss') ||
    location.pathname.startsWith('/masters/trading-accounts')
  )

  const [balanceSheetOpen, setBalanceSheetOpen] = useState(
    location.pathname.startsWith('/masters/balance-sheet')
  )

  const [assetsOpen, setAssetsOpen] = useState(
    location.pathname.startsWith('/masters/balance-sheet/assets')
  )

  const [liabilitiesOpen, setLiabilitiesOpen] = useState(
    location.pathname.startsWith('/masters/balance-sheet/liabilities')
  )

  const [profitLossOpen, setProfitLossOpen] = useState(
    location.pathname.startsWith('/masters/profit-loss')
  )

  const [expensesOpen, setExpensesOpen] = useState(
    location.pathname.startsWith('/masters/profit-loss/expenses')
  )

  const [incomesOpen, setIncomesOpen] = useState(
    location.pathname.startsWith('/masters/profit-loss/incomes')
  )

  const [generalMastersOpen, setGeneralMastersOpen] = useState(
    location.pathname.startsWith('/masters/general-masters')
  )

  const [societyMastersOpen, setSocietyMastersOpen] = useState(
    location.pathname.startsWith('/masters/society-masters')
  )

  // Expand the relevant section when navigating directly to a route
  useEffect(() => {
    const path = location.pathname

    if (path.startsWith('/masters/balance-sheet') ||
        path.startsWith('/masters/profit-loss') ||
        path.startsWith('/masters/trading-accounts')) {
      setAccountsOpen(true)
    }

    if (path.startsWith('/masters/balance-sheet')) {
      setBalanceSheetOpen(true)
    }

    if (path.startsWith('/masters/balance-sheet/assets')) {
      setAssetsOpen(true)
    }

    if (path.startsWith('/masters/balance-sheet/liabilities')) {
      setLiabilitiesOpen(true)
    }

    if (path.startsWith('/masters/profit-loss')) {
      setProfitLossOpen(true)
    }

    if (path.startsWith('/masters/profit-loss/expenses')) {
      setExpensesOpen(true)
    }

    if (path.startsWith('/masters/profit-loss/incomes')) {
      setIncomesOpen(true)
    }

    if (path.startsWith('/masters/general-masters')) {
      setGeneralMastersOpen(true)
    }

    if (path.startsWith('/masters/society-masters')) {
      setSocietyMastersOpen(true)
    }
  }, [location.pathname])

  // Permissions
  const userPermissions = [
    'View Users',
    'Create Users',
    'Edit Users',
    'View Customers',
    'Create Customers',
    'Edit Customers',
  ]

  const canAccessUsers = userPermissions.some((permission) =>
    can(permission)
  )

  const canAccessMasters =
    isSuperAdmin || isAdmin || can('View Masters')

  const dashboardPath = isSuperAdmin
    ? '/superadmin-dashboard'
    : isAdmin
      ? '/admin-dashboard'
      : '/role-dashboard'

  const administrationItems = []

  if (isSuperAdmin || canAccessUsers) {
    administrationItems.push(['Users', '/users', '👥'])
  }

  if (isSuperAdmin || isAdmin) {
    administrationItems.push([
      'Roles & Permissions',
      '/roles',
      '🪪',
    ])
  }

  const organizationItems = [
    ['Head Office', '/head-office', '🏛'],
    ['Branches', '/branches', '🏬'],
    ['Financial Years', '/financial-years', '📅'],
  ]

  // Balance Sheet categories
  const liabilityItems = [
    ['Share Capital', 'share-capital', '📄'],
    ['Reserve And Surplus', 'reserve-and-surplus', '📄'],
    ['Deposits', 'deposits', '📄'],
    ['Borrowings', 'borrowings', '📄'],
    ['Bills And Payables', 'bills-and-payables', '📄'],
    ['Current Liabilities', 'current-liabilities', '📄'],
    ['Other Liabilities', 'other-liabilities', '📄'],
  ]

  const assetItems = [
    ['Cash Account', 'cash-account', '📄'],
    ['Bank Accounts', 'bank-accounts', '📄'],
    ['Investments', 'investments', '📄'],
    ['Loans And Advances', 'loans-and-advances', '📄'],
    ['Fixed Asset', 'fixed-asset', '📄'],
    ['Current Asset', 'current-asset', '📄'],
    ['Other Assets', 'other-assets', '📄'],
  ]

  // Profit & Loss categories
  const expenseItems = [
    ['Interest On Deposits', 'interest-on-deposits', '📄'],
    ['Interest On Borrowings', 'interest-on-borrowings', '📄'],
    ['Administrative Expenses', 'administrative-expenses', '📄'],
    ['Audit Expenses', 'audit-expenses', '📄'],
    ['Depreciation Expenses', 'depreciation-expenses', '📄'],
    ['Expenses Accounts', 'expenses-accounts', '📄'],
    ['Other Expenses', 'other-expenses', '📄'],
  ]

  const incomeItems = [
    ['Interest On Loans', 'interest-on-loans', '📄'],
    ['Interest On Investments', 'interest-on-investments', '📄'],
    ['Interest On Bank Accounts', 'interest-on-bank-accounts', '📄'],
     ['Interest On Others', 'interest-on-others', '📄'],
    ['Admission Fees', 'admission-fees', '📄'],
    ['Income Accounts', 'income-accounts', '📄'],
    ['Other Incomes', 'other-incomes', '📄'],
  ]

  // General Masters
  const generalMasterItems = [
    ['City', 'city', '📄'],
    ['Taluk', 'taluk', '📄'],
    ['District', 'district', '📄'],
    ['State', 'state', '📄'],
    ['Designation', 'designation', '📄'],
    ['Religion', 'religion', '📄'],
    ['Caste', 'caste', '📄'],
    ['Caste Category', 'caste-category', '📄'],
    ['Citizen Type', 'citizen-type', '📄'],
  ]

  // Society Masters
  const societyMasterItems = [
    ['Member Category', 'member-category', '📄'],
    ['Directors', 'directors', '📄'],
    ['Customers', 'customers', '📄'],
    ['Interest Rates', 'interest-rates', '📄'],
    ['Former Types', 'former-types', '📄'],
    ['Ornament Types', 'ornament-types', '📄'],
    ['Document Type', 'document-type', '📄'],
    ['Land Types', 'land-types', '📄'],
    ['Property Types', 'property-types', '📄'],
    ['Meeting Types', 'meeting-types', '📄'],
    ['Purposes', 'purposes', '📄'],
    ['Vehicle Types', 'vehicle-types', '📄'],
    ['Locker Types', 'locker-types', '📄'],
    ['Locker Nos', 'locker-nos', '📄'],
    ['Account No', 'account-nos', '📄'],
    ['Member No', 'member-nos', '📄'],
    ['Configurations', 'configurations', '📄'],
  ]

  const handleNavigation = (to) => {
    if (to === '/login') {
      clearSession()
      navigate('/login', { replace: true })
      return
    }

    navigate(to)
    onNavigate?.()
  }

  const renderItems = (items) =>
    items.map(([label, to, icon]) => (
      <NavLink
        key={to}
        to={to}
        onClick={() => onNavigate?.()}
        className={({ isActive }) =>
          `nl ${isActive ? 'active' : ''}`
        }
      >
        <span>{icon}</span>
        {label}
      </NavLink>
    ))

  const renderCategoryItems = (items, basePath) =>
    items.map(([name, slug, icon]) => (
      <NavLink
        key={slug}
        to={`${basePath}/${slug}`}
        onClick={() => onNavigate?.()}
        className={({ isActive }) =>
          `nl master-child ${isActive ? 'active' : ''}`
        }
      >
        <span>{icon}</span>
        {name}
      </NavLink>
    ))

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="logo">
        <i>R</i>RURAL FINANCE
      </div>

      {/* MAIN */}
      <div>
        <div className="ng">MAIN</div>

        {renderItems([
          ['Dashboard', dashboardPath, '🏠'],
        ])}
      </div>

      {/* ORGANIZATION */}
      {isSuperAdmin && (
        <div>
          <div className="ng">ORGANIZATION</div>
          {renderItems(organizationItems)}
        </div>
      )}

      {/* ADMINISTRATION */}
      {administrationItems.length > 0 && (
        <div>
          <div className="ng">ADMINISTRATION</div>
          {renderItems(administrationItems)}
        </div>
      )}

      {/* MASTERS */}
      {canAccessMasters && (
        <div>
          <div className="ng">MASTERS</div>

          {/* 1. ACCOUNTS */}
          <button
            type="button"
            className={`nl master-toggle ${
              location.pathname.startsWith('/masters/balance-sheet') ||
              location.pathname.startsWith('/masters/profit-loss') ||
              location.pathname.startsWith('/masters/trading-accounts')
                ? 'active'
                : ''
            }`}
            onClick={() => setAccountsOpen((prev) => !prev)}
          >
            <span>📁</span>
            Accounts
            <span className="master-chevron">
              {accountsOpen ? '⌄' : '›'}
            </span>
          </button>

          {accountsOpen && (
            <div className="master-submenu">

              {/* BALANCE SHEET */}
              <button
                type="button"
                className={`nl master-toggle ${
                  location.pathname.startsWith('/masters/balance-sheet')
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  setBalanceSheetOpen((prev) => !prev)
                }
              >
                <span>📁</span>
                Balance Sheet
                <span className="master-chevron">
                  {balanceSheetOpen ? '⌄' : '›'}
                </span>
              </button>

              {balanceSheetOpen && (
                <div className="master-nested">

                  {/* LIABILITIES */}
                  <button
                    type="button"
                    className={`nl master-toggle ${
                      location.pathname.includes('/liabilities')
                        ? 'active'
                        : ''
                    }`}
                    onClick={() =>
                      setLiabilitiesOpen((prev) => !prev)
                    }
                  >
                    <span>📂</span>
                    Liabilities
                    <span className="master-chevron">
                      {liabilitiesOpen ? '⌄' : '›'}
                    </span>
                  </button>

                  {liabilitiesOpen && (
                    <div className="master-nested">
                      {renderCategoryItems(
                        liabilityItems,
                        '/masters/balance-sheet/liabilities'
                      )}
                    </div>
                  )}

                  {/* ASSETS */}
                  <div className="nl master-toggle asset-parent">
                    <NavLink
                      to="/masters/balance-sheet/assets"
                      end
                      onClick={() => onNavigate?.()}
                      className={({ isActive }) =>
                        `master-parent-link ${
                          isActive ? 'active' : ''
                        }`
                      }
                    >
                      <span>📂</span>
                      Assets
                    </NavLink>

                    <button
                      type="button"
                      className="master-chevron"
                      onClick={() =>
                        setAssetsOpen((prev) => !prev)
                      }
                      aria-label="Expand or collapse asset categories"
                    >
                      {assetsOpen ? '⌄' : '›'}
                    </button>
                  </div>

                  {assetsOpen && (
                    <div className="master-nested">
                      {renderCategoryItems(
                        assetItems,
                        '/masters/balance-sheet/assets'
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* PROFIT & LOSS */}
              <button
                type="button"
                className={`nl master-toggle ${
                  location.pathname.startsWith('/masters/profit-loss')
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  setProfitLossOpen((prev) => !prev)
                }
              >
                <span>📁</span>
                Profit & Loss
                <span className="master-chevron">
                  {profitLossOpen ? '⌄' : '›'}
                </span>
              </button>

              {profitLossOpen && (
                <div className="master-nested">

                  {/* EXPENSES */}
                  <button
                    type="button"
                    className={`nl master-toggle ${
                      location.pathname.includes('/expenses')
                        ? 'active'
                        : ''
                    }`}
                    onClick={() =>
                      setExpensesOpen((prev) => !prev)
                    }
                  >
                    <span>📂</span>
                    Expenses
                    <span className="master-chevron">
                      {expensesOpen ? '⌄' : '›'}
                    </span>
                  </button>

                  {expensesOpen && (
                    <div className="master-nested">
                      {renderCategoryItems(
                        expenseItems,
                        '/masters/profit-loss/expenses'
                      )}
                    </div>
                  )}

                  {/* INCOMES */}
                  <button
                    type="button"
                    className={`nl master-toggle ${
                      location.pathname.includes('/incomes')
                        ? 'active'
                        : ''
                    }`}
                    onClick={() =>
                      setIncomesOpen((prev) => !prev)
                    }
                  >
                    <span>📂</span>
                    Incomes
                    <span className="master-chevron">
                      {incomesOpen ? '⌄' : '›'}
                    </span>
                  </button>

                  {incomesOpen && (
                    <div className="master-nested">
                      {renderCategoryItems(
                        incomeItems,
                        '/masters/profit-loss/incomes'
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TRADING ACCOUNTS */}
              <NavLink
                to="/masters/trading-accounts"
                onClick={() => onNavigate?.()}
                className={({ isActive }) =>
                  `nl ${isActive ? 'active' : ''}`
                }
              >
                <span>📁</span>
                Trading Accounts
              </NavLink>
            </div>
          )}

          {/* 2. GENERAL MASTERS */}
          <button
            type="button"
            className={`nl master-toggle ${
              location.pathname.startsWith('/masters/general-masters')
                ? 'active'
                : ''
            }`}
            onClick={() =>
              setGeneralMastersOpen((prev) => !prev)
            }
          >
            <span>👥</span>
            General Masters
            <span className="master-chevron">
              {generalMastersOpen ? '⌄' : '›'}
            </span>
          </button>

          {generalMastersOpen && (
            <div className="master-nested">
              {renderCategoryItems(
                generalMasterItems,
                '/masters/general-masters'
              )}
            </div>
          )}

          {/* 3. SOCIETY MASTERS */}
          <button
            type="button"
            className={`nl master-toggle ${
              location.pathname.startsWith('/masters/society-masters')
                ? 'active'
                : ''
            }`}
            onClick={() =>
              setSocietyMastersOpen((prev) => !prev)
            }
          >
            <span>🏘️</span>
            Society Masters
            <span className="master-chevron">
              {societyMastersOpen ? '⌄' : '›'}
            </span>
          </button>

          {societyMastersOpen && (
            <div className="master-nested">
              {renderCategoryItems(
                societyMasterItems,
                '/masters/society-masters'
              )}
            </div>
          )}
        </div>
      )}

      {/* SYSTEM */}
      <div>
        <div className="ng">SYSTEM</div>

        <NavLink
          to="/login"
          onClick={(event) => {
            event.preventDefault()
            handleNavigation('/login')
          }}
          className="nl"
        >
          <span>⏻</span>
          Logout
        </NavLink>
      </div>
    </aside>
  )
}
