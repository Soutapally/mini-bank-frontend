
export default function TradingAccounts() {
  return (
    <div>
      <div className="ph">
        <div>
          <div className="bc">
            Masters
          </div>

          <h1>Trading Accounts</h1>

          <p className="mu">
            Manage trading account groups and ledger accounts here.
          </p>
        </div>
      </div>

      <div className="g k2">
        {/* Purchase Accounts */}
        <div className="cd">
          <h2>Purchase Accounts</h2>
          <p className="mu">
            Manage purchase-related accounts here.
          </p>
        </div>

        {/* Sales Accounts */}
        <div className="cd">
          <h2>Sales Accounts</h2>
          <p className="mu">
            Manage sales-related accounts here.
          </p>
        </div>

        {/* Direct Expenses */}
        <div className="cd">
          <h2>Direct Expenses</h2>
          <p className="mu">
            Manage direct expense accounts here.
          </p>
        </div>

        {/* Direct Incomes */}
        <div className="cd">
          <h2>Direct Incomes</h2>
          <p className="mu">
            Manage direct income accounts here.
          </p>
        </div>
      </div>
    </div>
  )
}
