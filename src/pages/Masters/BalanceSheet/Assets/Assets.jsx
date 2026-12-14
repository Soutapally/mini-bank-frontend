
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../../../context/appContext'
import PageHeader from '../../../../components/common/PageHeader'

const assetCategories = [
  {
    title: 'Cash Account',
    description: 'Manage cash accounts and opening balances.',
    category: 'cash-account',
    icon: '💵',
    path: '/masters/balance-sheet/assets/cash-account',
  },
  {
    title: 'Bank Accounts',
    description: 'Manage bank accounts and banking details.',
    category: 'bank-accounts',
    icon: '🏦',
    path: '/masters/balance-sheet/assets/bank-accounts',
  },
  {
    title: 'Investments',
    description: 'Manage deposits and other investments.',
    category: 'investments',
    icon: '📈',
    path: '/masters/balance-sheet/assets/investments',
  },
  {
    title: 'Loans and Advances',
    description: 'Manage loans given and advances.',
    category: 'loans-and-advances',
    icon: '💰',
    path: '/masters/balance-sheet/assets/loans-and-advances',
  },
  {
    title: 'Fixed Asset',
    description: 'Manage property, equipment and fixed assets.',
    category: 'fixed-asset',
    icon: '🏢',
    path: '/masters/balance-sheet/assets/fixed-asset',
  },
  {
    title: 'Current Asset',
    description: 'Manage current assets and their valuations.',
    category: 'current-asset',
    icon: '📦',
    path: '/masters/balance-sheet/assets/current-asset',
  },
  {
    title: 'Other Assets',
    description: 'Manage other business assets.',
    category: 'other-assets',
    icon: '📋',
    path: '/masters/balance-sheet/assets/other-assets',
  },
]

function Assets() {
  const navigate = useNavigate()
  const { assets, loadAssets } = useApp()

  useEffect(() => {
    loadAssets()
  }, [loadAssets])

  const categoryCounts = useMemo(() => {
    const counts = {}

    assetCategories.forEach((item) => {
      counts[item.category] = (assets || []).filter(
        (asset) => asset.category === item.category
      ).length
    })

    return counts
  }, [assets])

  const totalAssets = (assets || []).length

  const totalOpeningBalance = (assets || []).reduce(
    (total, asset) => total + Number(asset.opening_balance || 0),
    0
  )

  return (
    <div className="page-container">
      <PageHeader
        title="Assets"
        subtitle="Manage and maintain all your business asset accounts."
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="cd">
          <div className="text-sm text-gray-500">Total Asset Records</div>
          <h2 className="text-2xl font-semibold mt-2">
            {totalAssets}
          </h2>
        </div>

        <div className="cd">
          <div className="text-sm text-gray-500">Asset Categories</div>
          <h2 className="text-2xl font-semibold mt-2">
            {assetCategories.length}
          </h2>
        </div>

        <div className="cd">
          <div className="text-sm text-gray-500">Total Opening Balance</div>
          <h2 className="text-2xl font-semibold mt-2">
            ₹{totalOpeningBalance.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>
      </div>

      {/* Asset Categories */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Asset Categories</h3>
        <p className="text-sm text-gray-500 mt-1">
          Select a category to view and manage its records.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assetCategories.map((item) => (
          <button
            key={item.category}
            type="button"
            onClick={() => navigate(item.path)}
            className="cd text-left w-full hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="text-3xl">
                  {item.icon}
                </div>

                <div>
                  <h4 className="font-semibold">
                    {item.title}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {item.description}
                  </p>
                </div>
              </div>

              <span className="text-gray-400 text-lg">→</span>
            </div>

            <div className="mt-5 pt-3 border-t border-gray-200 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Total Records
              </span>

              <span className="font-semibold">
                {categoryCounts[item.category] || 0}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Assets
